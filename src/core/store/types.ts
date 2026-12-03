import type {
  EditorSettings,
  EligmaDocument,
  ProjectMode,
  SaveState,
  ToolId,
  Viewport,
} from "@/core/domain/types";

export type LeftTab = "pages" | "layers" | "assets" | "components" | "tokens";

export interface EligmaStore {
  doc: EligmaDocument;
  past: EligmaDocument[];
  future: EligmaDocument[];
  hydrated: boolean;
  selection: string[];
  hoveredId: string | null;
  tool: ToolId;
  viewport: Viewport;
  editingTextId: string | null;
  leftTab: LeftTab;
  inspectorOpen: boolean;
  settings: EditorSettings;
  saveState: SaveState;
  lastSavedAt: number | null;
  previewFrameId: string | null;
  templatesOpen: boolean;
  exportOpen: boolean;
  searchOpen: boolean;
  shortcutsOpen: boolean;
  settingsOpen: boolean;
  pagesOpen: boolean;
  backupsOpen: boolean;

  hydrate: (doc: EligmaDocument, settings: EditorSettings) => void;
  setTool: (tool: ToolId) => void;
  setSelection: (ids: string[]) => void;
  toggleSelection: (id: string) => void;
  clearSelection: () => void;
  setHovered: (id: string | null) => void;
  setViewport: (viewport: Viewport) => void;
  zoomAt: (zoom: number, screenPoint?: { x: number; y: number }) => void;
  fitToScreen: (size: { width: number; height: number }) => void;
  setEditingText: (id: string | null) => void;
  setLeftTab: (tab: LeftTab) => void;
  toggleInspector: () => void;
  setInspectorOpen: (open: boolean) => void;
  setPreview: (frameId: string | null) => void;
  setTemplatesOpen: (open: boolean) => void;
  setExportOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setShortcutsOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  setBackupsOpen: (open: boolean) => void;
  updateSettings: (patch: Partial<EditorSettings>) => void;
  setSaveState: (state: SaveState) => void;
  markSaved: () => void;
  markDirty: () => void;

  updateDoc: (mutator: (doc: EligmaDocument) => void, options?: { history?: boolean }) => void;
  pushHistory: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;

  addNode: (node: import("@/core/domain/types").SceneNode, parentId?: string | null) => string;
  updateNode: (id: string, patch: Partial<import("@/core/domain/types").SceneNode>) => void;
  updateNodes: (ids: string[], patch: Partial<import("@/core/domain/types").SceneNode>) => void;
  deleteSelection: () => void;
  duplicateSelection: () => void;
  groupSelection: () => void;
  ungroupSelection: () => void;
  alignSelection: (alignment: "left" | "center" | "right" | "top" | "middle" | "bottom") => void;
  distributeSelection: (axis: "horizontal" | "vertical") => void;
  reorderSelection: (direction: "front" | "back" | "forward" | "backward") => void;
  setActivePage: (pageId: string) => void;
  addPage: (name?: string) => string;
  renamePage: (pageId: string, name: string) => void;
  deletePage: (pageId: string) => void;
  setDocumentName: (name: string) => void;
  setProjectMode: (mode: ProjectMode) => void;
  replaceDocument: (doc: EligmaDocument) => void;
  resetDocument: () => void;
}

export type StoreSetter = (
  partial:
    | Partial<EligmaStore>
    | ((state: EligmaStore) => Partial<EligmaStore>),
) => void;
export type StoreGetter = () => EligmaStore;
