import { createAsset, createDocument } from "@/core/domain/factories";
import { parseDocument, serializeDocument } from "@/core/domain/migrations";
import type { Asset, EditorSettings, EligmaDocument } from "@/core/domain/types";
import { DEFAULT_SETTINGS, useEligmaStore } from "@/core/store";
import { pickFile, readFileAsDataUrl, readFileAsText, saveFile } from "@/core/export/download";
import { isTauriRuntime } from "./adapter";
import { indexedDbAdapter, persistKeys } from "./indexeddb";
import {
  tauriAssetImport,
  tauriBackupCreate,
  tauriBackupDelete,
  tauriBackupList,
  tauriBackupRead,
  tauriProjectRead,
  tauriProjectWrite,
  tauriRecentAdd,
  tauriRecentList,
  type BackupRow,
  type RecentFile,
} from "./tauri";

interface StoredBackup extends BackupRow {
  data: EligmaDocument;
}

function mergeSettings(raw: unknown): EditorSettings {
  if (!raw || typeof raw !== "object") return DEFAULT_SETTINGS;
  return { ...DEFAULT_SETTINGS, ...(raw as Partial<EditorSettings>) };
}

function imageSize(dataUrl: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve({ width: image.naturalWidth || 1, height: image.naturalHeight || 1 });
    image.onerror = () => resolve({ width: 1, height: 1 });
    image.src = dataUrl;
  });
}

function stripDataUrl(dataUrl: string): string {
  return dataUrl.slice(dataUrl.indexOf(",") + 1);
}

class PersistenceService {
  private adapter = indexedDbAdapter;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private settingsTimer: ReturnType<typeof setTimeout> | undefined;
  private pending: EligmaDocument | null = null;
  private savedCount = 0;
  private started = false;
  private recent: RecentFile[] = [];

  async load(): Promise<{ doc: EligmaDocument; settings: EditorSettings }> {
    let doc = createDocument("Projeto sem título");
    try {
      const raw = await this.adapter.get<unknown>(persistKeys.autosave);
      if (raw) doc = parseDocument(raw);
    } catch (error) {
      console.warn("Autosave inválido; começando um projeto novo.", error);
    }
    let settings = DEFAULT_SETTINGS;
    try {
      settings = mergeSettings(await this.adapter.get<unknown>(persistKeys.settings));
    } catch (error) {
      console.warn("Configurações inválidas; usando os padrões.", error);
    }
    this.recent = (await this.adapter.get<RecentFile[]>(persistKeys.recent)) ?? [];
    return { doc, settings };
  }

  startAutosave(): void {
    if (this.started) return;
    this.started = true;
    useEligmaStore.subscribe((state, previous) => {
      if (state.doc !== previous.doc) this.schedule(state.doc);
      if (state.settings !== previous.settings) this.scheduleSettings(state.settings);
    });
  }

  private schedule(doc: EligmaDocument): void {
    if (!useEligmaStore.getState().settings.autosave) return;
    this.pending = doc;
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      void this.flushNow();
    }, 700);
  }

  private scheduleSettings(settings: EditorSettings): void {
    if (this.settingsTimer) clearTimeout(this.settingsTimer);
    this.settingsTimer = setTimeout(() => {
      void this.adapter.set(persistKeys.settings, settings);
    }, 300);
  }

  async flushNow(): Promise<void> {
    if (this.timer) clearTimeout(this.timer);
    this.timer = undefined;
    const doc = this.pending ?? useEligmaStore.getState().doc;
    this.pending = null;
    if (!doc) return;
    useEligmaStore.getState().setSaveState("saving");
    try {
      await this.adapter.set(persistKeys.autosave, doc);
      await this.adapter.set(persistKeys.settings, useEligmaStore.getState().settings);
      useEligmaStore.getState().markSaved();
      this.savedCount += 1;
      if (this.savedCount % 20 === 0) void this.createBackup("Automático");
    } catch (error) {
      console.error(error);
      useEligmaStore.getState().setSaveState("error");
    }
  }

  async saveAs(doc: EligmaDocument): Promise<string | null> {
    const json = serializeDocument(doc);
    if (isTauriRuntime()) {
      const { save } = await import("@tauri-apps/plugin-dialog");
      const path = await save({
        defaultPath: `${doc.name}.eligma`,
        filters: [
          { name: "Projeto Eligma", extensions: ["eligma"] },
          { name: "JSON", extensions: ["json"] },
        ],
      });
      if (!path) return null;
      await tauriProjectWrite(path, json);
      await tauriRecentAdd(path, doc.name);
      await this.adapter.set(persistKeys.autosave, doc);
      useEligmaStore.getState().markSaved();
      return path;
    }
    return saveFile(`${doc.name}.eligma`, json, [{ name: "Projeto Eligma", extensions: ["eligma", "json"] }]);
  }

  async openFile(): Promise<EligmaDocument | null> {
    let raw: string | null = null;
    let path: string | null = null;
    if (isTauriRuntime()) {
      const { open } = await import("@tauri-apps/plugin-dialog");
      const picked = await open({
        multiple: false,
        filters: [{ name: "Projeto Eligma", extensions: ["eligma", "json"] }],
      });
      if (!picked || Array.isArray(picked)) return null;
      path = picked;
      raw = await tauriProjectRead(path);
    } else {
      const file = await pickFile(".eligma,.json,application/json");
      if (!file) return null;
      raw = await readFileAsText(file);
      path = file.name;
    }
    if (!raw) return null;
    const doc = parseDocument(raw);
    useEligmaStore.getState().replaceDocument(doc);
    await this.adapter.set(persistKeys.autosave, doc);
    if (path) {
      if (isTauriRuntime()) await tauriRecentAdd(path, doc.name);
      else await this.rememberRecent(path, doc.name);
    }
    return doc;
  }

  async importImage(): Promise<Asset | null> {
    if (isTauriRuntime()) {
      const { open } = await import("@tauri-apps/plugin-dialog");
      const picked = await open({
        multiple: false,
        filters: [{ name: "Imagens", extensions: ["png", "jpg", "jpeg", "webp", "gif", "svg"] }],
      });
      if (!picked || Array.isArray(picked)) return null;
      const file = await tauriAssetImport(picked);
      const dataUrl = `data:${file.mime};base64,${file.dataBase64}`;
      const size = await imageSize(dataUrl);
      return createAsset({
        name: file.name,
        mime: file.mime,
        width: size.width,
        height: size.height,
        size: file.size,
        dataUrl,
      });
    }
    const file = await pickFile("image/*");
    if (!file) return null;
    const dataUrl = await readFileAsDataUrl(file);
    const size = await imageSize(dataUrl);
    return createAsset({
      name: file.name,
      mime: file.type || "image/png",
      width: size.width,
      height: size.height,
      size: file.size,
      dataUrl,
    });
  }

  async listRecent(): Promise<RecentFile[]> {
    if (isTauriRuntime()) {
      try {
        this.recent = await tauriRecentList();
      } catch {
        this.recent = [];
      }
      return this.recent;
    }
    return (await this.adapter.get<RecentFile[]>(persistKeys.recent)) ?? [];
  }

  private async rememberRecent(path: string, name: string): Promise<void> {
    const entries = (await this.adapter.get<RecentFile[]>(persistKeys.recent)) ?? [];
    const next = [
      { path, name, openedAt: Date.now() },
      ...entries.filter((entry) => entry.path !== path),
    ].slice(0, 8);
    this.recent = next;
    await this.adapter.set(persistKeys.recent, next);
  }

  async openRecent(entry: RecentFile): Promise<EligmaDocument | null> {
    if (isTauriRuntime()) {
      const raw = await tauriProjectRead(entry.path);
      const doc = parseDocument(raw);
      useEligmaStore.getState().replaceDocument(doc);
      await tauriRecentAdd(entry.path, doc.name);
      return doc;
    }
    return null;
  }

  async createBackup(label: string): Promise<BackupRow | null> {
    const doc = useEligmaStore.getState().doc;
    if (isTauriRuntime()) {
      try {
        return await tauriBackupCreate(label, doc);
      } catch (error) {
        console.warn("Backup nativo indisponível", error);
      }
    }
    const stored = (await this.adapter.get<StoredBackup[]>(persistKeys.backups)) ?? [];
    const id = `backup_${Date.now().toString(36)}`;
    const entry: StoredBackup = {
      id,
      label,
      createdAt: Date.now(),
      size: JSON.stringify(doc).length,
      data: doc,
    };
    const next = [entry, ...stored].slice(0, 10);
    await this.adapter.set(persistKeys.backups, next);
    const { data: _data, ...row } = entry;
    void _data;
    return row;
  }

  async listBackups(): Promise<BackupRow[]> {
    if (isTauriRuntime()) {
      try {
        return await tauriBackupList();
      } catch {
        return [];
      }
    }
    const stored = (await this.adapter.get<StoredBackup[]>(persistKeys.backups)) ?? [];
    return stored.map(({ data: _data, ...row }) => {
      void _data;
      return row;
    });
  }

  async restoreBackup(id: string): Promise<EligmaDocument | null> {
    let raw: string | null = null;
    if (isTauriRuntime()) {
      try {
        raw = await tauriBackupRead(id);
      } catch {
        raw = null;
      }
    }
    if (!raw) {
      const stored = (await this.adapter.get<StoredBackup[]>(persistKeys.backups)) ?? [];
      const entry = stored.find((item) => item.id === id);
      if (!entry) return null;
      useEligmaStore.getState().replaceDocument(entry.data);
      return entry.data;
    }
    const doc = parseDocument(raw);
    useEligmaStore.getState().replaceDocument(doc);
    return doc;
  }

  async deleteBackup(id: string): Promise<void> {
    if (isTauriRuntime()) {
      try {
        await tauriBackupDelete(id);
        return;
      } catch {
        /* fallback local */
      }
    }
    const stored = (await this.adapter.get<StoredBackup[]>(persistKeys.backups)) ?? [];
    await this.adapter.set(
      persistKeys.backups,
      stored.filter((entry) => entry.id !== id),
    );
  }

  async saveAssetBackup(doc: EligmaDocument): Promise<void> {
    await this.adapter.set(persistKeys.autosave, doc);
  }

  async textFileToBase64(dataUrl: string): Promise<string> {
    return stripDataUrl(dataUrl);
  }
}

export const persistenceService = new PersistenceService();
