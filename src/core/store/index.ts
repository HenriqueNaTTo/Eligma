import { create } from "zustand";
import { produce } from "immer";
import {
  createDocument,
  createPage,
} from "@/core/domain/factories";
import {
  appendNode,
  duplicateNode,
  groupNodes,
  pageBounds,
  removeNode,
  reorderNode,
  selectionBounds,
  ungroupNode,
} from "@/core/domain/scene";
import {
  clampZoom,
  fitViewport,
  unionBounds,
  worldBounds,
  worldDeltaToLocal,
  type Rect,
} from "@/core/domain/geometry";
import { reflowPage } from "@/core/domain/layout";
import type { EditorSettings, EligmaDocument, Page, SceneNode } from "@/core/domain/types";
import type { EligmaStore } from "./types";

const HISTORY_LIMIT = 80;

export const DEFAULT_SETTINGS: EditorSettings = {
  theme: "dark",
  accent: "blue",
  grid: true,
  gridSize: 8,
  snap: true,
  rulers: true,
  minimap: true,
  safeArea: true,
  leftPanelWidth: 248,
  inspectorOpen: true,
  animations: true,
  autosave: true,
};

export function activePageOf(doc: EligmaDocument): Page {
  return doc.pages.find((page) => page.id === doc.activePageId) ?? doc.pages[0];
}

function nodeMap(doc: EligmaDocument): Map<string, SceneNode> {
  const map = new Map<string, SceneNode>();
  for (const page of doc.pages) {
    for (const node of Object.values(page.nodes)) map.set(node.id, node);
  }
  return map;
}

function boundsOfNodes(page: Page, ids: string[]): Rect | null {
  return selectionBounds(page, ids);
}

const initialDocument = createDocument("Projeto sem título");

export const useEligmaStore = create<EligmaStore>((set, get) => ({
  doc: initialDocument,
  past: [],
  future: [],
  hydrated: false,
  selection: [],
  hoveredId: null,
  tool: "select",
  viewport: { x: 0, y: 0, zoom: 1 },
  editingTextId: null,
  leftTab: "layers",
  inspectorOpen: true,
  settings: DEFAULT_SETTINGS,
  saveState: "idle",
  lastSavedAt: null,
  previewFrameId: null,
  templatesOpen: false,
  exportOpen: false,
  searchOpen: false,
  shortcutsOpen: false,
  settingsOpen: false,
  pagesOpen: false,
  backupsOpen: false,

  hydrate(doc, settings) {
    const reflowed = produce(doc, (draft) => {
      for (const page of draft.pages) reflowPage(page);
    });
    set({
      doc: reflowed,
      settings: { ...DEFAULT_SETTINGS, ...settings },
      hydrated: true,
      past: [],
      future: [],
      selection: [],
      viewport: { x: 0, y: 0, zoom: 0.7 },
    });
  },

  setTool(tool) {
    set({ tool, editingTextId: null });
  },

  setSelection(ids) {
    set({ selection: [...new Set(ids)] });
  },

  toggleSelection(id) {
    set((state) => ({
      selection: state.selection.includes(id)
        ? state.selection.filter((item) => item !== id)
        : [...state.selection, id],
    }));
  },

  clearSelection() {
    set({ selection: [], editingTextId: null });
  },

  setHovered(id) {
    set({ hoveredId: id });
  },

  setViewport(viewport) {
    set({ viewport: { ...viewport, zoom: clampZoom(viewport.zoom) } });
  },

  zoomAt(zoom, screenPoint) {
    set((state) => {
      const nextZoom = clampZoom(zoom);
      const point = screenPoint ?? { x: 0, y: 0 };
      const worldX = (point.x - state.viewport.x) / state.viewport.zoom;
      const worldY = (point.y - state.viewport.y) / state.viewport.zoom;
      return {
        viewport: {
          zoom: nextZoom,
          x: point.x - worldX * nextZoom,
          y: point.y - worldY * nextZoom,
        },
      };
    });
  },

  fitToScreen(size) {
    set((state) => {
      const page = activePageOf(state.doc);
      const bounds = pageBounds(page);
      return { viewport: fitViewport(bounds, size) };
    });
  },

  setEditingText(id) {
    set({ editingTextId: id, tool: id ? "text" : "select" });
  },

  setLeftTab(tab) {
    set({ leftTab: tab });
  },

  toggleInspector() {
    set((state) => ({ inspectorOpen: !state.inspectorOpen }));
  },

  setInspectorOpen(open) {
    set({ inspectorOpen: open });
  },

  setPreview(frameId) {
    set({ previewFrameId: frameId, editingTextId: null });
  },

  setTemplatesOpen(open) {
    set({ templatesOpen: open });
  },

  setExportOpen(open) {
    set({ exportOpen: open });
  },

  setSearchOpen(open) {
    set({ searchOpen: open });
  },

  setShortcutsOpen(open) {
    set({ shortcutsOpen: open });
  },

  setSettingsOpen(open) {
    set({ settingsOpen: open });
  },

  setBackupsOpen(open) {
    set({ backupsOpen: open });
  },

  updateSettings(patch) {
    set((state) => ({ settings: { ...state.settings, ...patch } }));
  },

  setSaveState(saveState) {
    set({ saveState });
  },

  markSaved() {
    set({ saveState: "saved", lastSavedAt: Date.now() });
  },

  markDirty() {
    set({ saveState: "idle" });
  },

  updateDoc(mutator, options = {}) {
    set((state) => {
      const history = options.history !== false;
      const next = produce(state.doc, (draft) => {
        mutator(draft);
        draft.updatedAt = Date.now();
        for (const page of draft.pages) reflowPage(page);
      });
      if (next === state.doc) return state;
      const valid = nodeMap(next);
      return {
        doc: next,
        past: history ? [...state.past, state.doc].slice(-HISTORY_LIMIT) : state.past,
        future: history ? [] : state.future,
        selection: state.selection.filter((id) => valid.has(id)),
        editingTextId: state.editingTextId && valid.has(state.editingTextId) ? state.editingTextId : null,
        saveState: "idle",
      };
    });
  },

  pushHistory() {
    set((state) => ({
      past: [...state.past, state.doc].slice(-HISTORY_LIMIT),
      future: [],
    }));
  },

  undo() {
    set((state) => {
      const previous = state.past[state.past.length - 1];
      if (!previous) return state;
      const valid = nodeMap(previous);
      return {
        doc: previous,
        past: state.past.slice(0, -1),
        future: [state.doc, ...state.future].slice(0, HISTORY_LIMIT),
        selection: state.selection.filter((id) => valid.has(id)),
        editingTextId: null,
        previewFrameId: null,
        saveState: "idle",
      };
    });
  },

  redo() {
    set((state) => {
      const next = state.future[0];
      if (!next) return state;
      const valid = nodeMap(next);
      return {
        doc: next,
        past: [...state.past, state.doc].slice(-HISTORY_LIMIT),
        future: state.future.slice(1),
        selection: state.selection.filter((id) => valid.has(id)),
        editingTextId: null,
        previewFrameId: null,
        saveState: "idle",
      };
    });
  },

  canUndo() {
    return get().past.length > 0;
  },

  canRedo() {
    return get().future.length > 0;
  },

  addNode(node, parentId = null) {
    get().updateDoc((doc) => {
      const page = activePageOf(doc);
      appendNode(page, node, parentId ?? null);
      if (node.isComponent) {
        // Componentes criados pelo usuário são registrados pelo inspetor.
      }
    });
    set({ selection: [node.id], tool: "select" });
    return node.id;
  },

  updateNode(id, patch) {
    get().updateDoc((doc) => {
      for (const page of doc.pages) {
        const node = page.nodes[id];
        if (!node) continue;
        Object.assign(node, patch);
        return;
      }
    });
  },

  updateNodes(ids, patch) {
    get().updateDoc((doc) => {
      const map = nodeMap(doc);
      for (const id of ids) {
        const node = map.get(id);
        if (!node) continue;
        Object.assign(node, patch);
      }
    });
  },

  deleteSelection() {
    const ids = get().selection;
    if (ids.length === 0) return;
    get().updateDoc((doc) => {
      for (const page of doc.pages) {
        for (const id of ids) {
          const node = page.nodes[id];
          if (!node) continue;
          if (node.componentId) delete doc.components[node.componentId];
          removeNode(page, id);
        }
      }
    });
    set({ selection: [], editingTextId: null });
  },

  duplicateSelection() {
    const ids = get().selection;
    if (ids.length === 0) return;
    let newIds: string[] = [];
    get().updateDoc((doc) => {
      const page = activePageOf(doc);
      for (const id of ids) {
        if (!page.nodes[id]) continue;
        const cloneId = duplicateNode(page, id);
        if (cloneId) newIds.push(cloneId);
      }
    });
    if (newIds.length > 0) set({ selection: newIds });
  },

  groupSelection() {
    const ids = get().selection;
    if (ids.length < 2) return;
    let groupId: string | null = null;
    get().updateDoc((doc) => {
      const page = activePageOf(doc);
      groupId = groupNodes(page, ids);
    });
    if (groupId) set({ selection: [groupId] });
  },

  ungroupSelection() {
    const ids = get().selection;
    if (ids.length === 0) return;
    let children: string[] = [];
    get().updateDoc((doc) => {
      const page = activePageOf(doc);
      for (const id of ids) {
        const node = page.nodes[id];
        if (node?.type !== "group") continue;
        children = [...children, ...ungroupNode(page, id)];
      }
    });
    if (children.length > 0) set({ selection: children });
  },

  alignSelection(alignment) {
    const ids = get().selection;
    if (ids.length < 2) return;
    get().updateDoc((doc) => {
      const page = activePageOf(doc);
      const target = boundsOfNodes(page, ids);
      if (!target) return;
      for (const id of ids) {
        const node = page.nodes[id];
        if (!node) continue;
        const bounds = worldBounds(page.nodes, node);
        let dx = 0;
        let dy = 0;
        if (alignment === "left") dx = target.x - bounds.x;
        if (alignment === "center") dx = target.x + target.width / 2 - (bounds.x + bounds.width / 2);
        if (alignment === "right") dx = target.x + target.width - (bounds.x + bounds.width);
        if (alignment === "top") dy = target.y - bounds.y;
        if (alignment === "middle") dy = target.y + target.height / 2 - (bounds.y + bounds.height / 2);
        if (alignment === "bottom") dy = target.y + target.height - (bounds.y + bounds.height);
        if (dx === 0 && dy === 0) continue;
        const local = worldDeltaToLocal(page.nodes, node, { x: dx, y: dy });
        node.x += local.x;
        node.y += local.y;
      }
    });
  },

  distributeSelection(axis) {
    const ids = get().selection;
    if (ids.length < 3) return;
    get().updateDoc((doc) => {
      const page = activePageOf(doc);
      const items = ids
        .map((id) => page.nodes[id])
        .filter((node): node is SceneNode => Boolean(node))
        .map((node) => ({ node, bounds: worldBounds(page.nodes, node) }))
        .sort((a, b) => (axis === "horizontal" ? a.bounds.x - b.bounds.x : a.bounds.y - b.bounds.y));
      if (items.length < 3) return;
      const first = items[0].bounds;
      const last = items[items.length - 1].bounds;
      if (axis === "horizontal") {
        const total = items.reduce((sum, item) => sum + item.bounds.width, 0);
        const gap = (last.x + last.width - first.x - total) / (items.length - 1);
        let cursor = first.x;
        for (const item of items) {
          const local = worldDeltaToLocal(page.nodes, item.node, { x: cursor - item.bounds.x, y: 0 });
          item.node.x += local.x;
          cursor += item.bounds.width + gap;
        }
      } else {
        const total = items.reduce((sum, item) => sum + item.bounds.height, 0);
        const gap = (last.y + last.height - first.y - total) / (items.length - 1);
        let cursor = first.y;
        for (const item of items) {
          const local = worldDeltaToLocal(page.nodes, item.node, { x: 0, y: cursor - item.bounds.y });
          item.node.y += local.y;
          cursor += item.bounds.height + gap;
        }
      }
    });
  },

  reorderSelection(direction) {
    const ids = get().selection;
    if (ids.length === 0) return;
    get().updateDoc((doc) => {
      const page = activePageOf(doc);
      for (const id of ids) reorderNode(page, id, direction);
    });
  },

  setActivePage(pageId) {
    if (!get().doc.pages.some((page) => page.id === pageId)) return;
    set({ doc: produce(get().doc, (draft) => { draft.activePageId = pageId; }), selection: [], editingTextId: null });
  },

  addPage(name) {
    const page = createPage(name ?? `Página ${get().doc.pages.length + 1}`);
    get().updateDoc((doc) => {
      doc.pages.push(page);
      doc.activePageId = page.id;
    });
    set({ selection: [], pagesOpen: false });
    return page.id;
  },

  renamePage(pageId, name) {
    get().updateDoc((doc) => {
      const page = doc.pages.find((item) => item.id === pageId);
      if (page) page.name = name.trim() || page.name;
    });
  },

  deletePage(pageId) {
    const doc = get().doc;
    if (doc.pages.length <= 1) return;
    get().updateDoc((draft) => {
      const index = draft.pages.findIndex((page) => page.id === pageId);
      if (index < 0) return;
      draft.pages.splice(index, 1);
      for (const [componentId, entry] of Object.entries(draft.components)) {
        if (entry.pageId === pageId) delete draft.components[componentId];
      }
      if (draft.activePageId === pageId) {
        draft.activePageId = draft.pages[Math.max(0, index - 1)].id;
      }
    });
    set({ selection: [] });
  },

  setDocumentName(name) {
    get().updateDoc((doc) => {
      doc.name = name.trim() || "Projeto sem título";
    });
  },

  setProjectMode(mode) {
    get().updateDoc((doc) => {
      doc.mode = mode;
    });
  },

  replaceDocument(doc) {
    set({
      doc,
      past: [],
      future: [],
      selection: [],
      editingTextId: null,
      previewFrameId: null,
      hydrated: true,
      viewport: { x: 0, y: 0, zoom: 0.7 },
    });
  },

  resetDocument() {
    const doc = createDocument("Projeto sem título");
    get().replaceDocument(doc);
  },
}));

export function useActivePage(): Page {
  const doc = useEligmaStore((state) => state.doc);
  return activePageOf(doc);
}

export function useSelectedNodes(): SceneNode[] {
  const doc = useEligmaStore((state) => state.doc);
  const selection = useEligmaStore((state) => state.selection);
  const page = activePageOf(doc);
  return selection.map((id) => page.nodes[id]).filter((node): node is SceneNode => Boolean(node));
}

export function useSelectionBounds(): Rect | null {
  const page = useActivePage();
  const selection = useEligmaStore((state) => state.selection);
  return selection.length > 0 ? unionBounds(selection.map((id) => {
    const node = page.nodes[id];
    return node ? worldBounds(page.nodes, node) : null;
  }).filter((rect): rect is Rect => Boolean(rect))) : null;
}
