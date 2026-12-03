import type { EligmaDocument } from "@/core/domain/types";
import { invokeTauri } from "./adapter";

export interface RecentFile {
  path: string;
  name: string;
  openedAt: number;
}

export interface BackupRow {
  id: string;
  label: string;
  createdAt: number;
  size: number;
}

export async function tauriProjectRead(path: string): Promise<string> {
  return invokeTauri<string>("project_read", { path });
}

export async function tauriProjectWrite(path: string, data: string): Promise<void> {
  await invokeTauri("project_write", { path, data });
}

export async function tauriRecentAdd(path: string, name: string): Promise<void> {
  await invokeTauri("recent_add", { path, name });
}

export async function tauriRecentList(): Promise<RecentFile[]> {
  return invokeTauri<RecentFile[]>("recent_list");
}

export async function tauriAssetImport(
  path: string,
): Promise<{ name: string; mime: string; size: number; dataBase64: string }> {
  return invokeTauri("asset_import", { path });
}

export async function tauriBackupList(): Promise<BackupRow[]> {
  return invokeTauri<BackupRow[]>("backup_list");
}

export async function tauriBackupCreate(label: string, document: EligmaDocument): Promise<BackupRow> {
  return invokeTauri<BackupRow>("backup_create", {
    label,
    dataJson: JSON.stringify(document),
    keep: 12,
  });
}

export async function tauriBackupRead(id: string): Promise<string> {
  return invokeTauri<string>("backup_read", { id });
}

export async function tauriBackupDelete(id: string): Promise<void> {
  await invokeTauri("backup_delete", { id });
}
