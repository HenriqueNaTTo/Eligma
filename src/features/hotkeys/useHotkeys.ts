import { useEffect } from "react";
import { toast } from "sonner";
import { activePageOf, useEligmaStore } from "@/core/store";
import { persistenceService } from "@/core/persistence/service";
import { ancestorsOf } from "@/core/domain/scene";
import { isEditableTarget } from "@/lib/utils";
import type { ToolId } from "@/core/domain/types";

const TOOL_KEYS: Record<string, ToolId> = {
  v: "select",
  f: "frame",
  r: "rect",
  o: "ellipse",
  l: "line",
  y: "polygon",
  p: "path",
  t: "text",
  i: "image",
  h: "hand",
};

function stageSize(): { width: number; height: number } {
  const stage = document.querySelector<HTMLElement>("[data-stage]");
  if (stage) return { width: stage.clientWidth, height: stage.clientHeight };
  return { width: Math.max(600, window.innerWidth - 500), height: Math.max(400, window.innerHeight - 120) };
}

function topLevelIds(pageId: string, ids: string[]): string[] {
  const state = useEligmaStore.getState();
  const page = state.doc.pages.find((item) => item.id === pageId) ?? activePageOf(state.doc);
  const set = new Set(ids);
  return ids.filter((id) => {
    const node = page.nodes[id];
    if (!node) return false;
    return !ancestorsOf(page, id).some((ancestor) => set.has(ancestor.id));
  });
}

export function useAppHotkeys(): void {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target)) return;
      const state = useEligmaStore.getState();
      const meta = event.ctrlKey || event.metaKey;
      const key = event.key;
      const lower = key.toLowerCase();

      if (meta) {
        if (lower === "z" && event.shiftKey) {
          event.preventDefault();
          state.redo();
          return;
        }
        if (lower === "z") {
          event.preventDefault();
          state.undo();
          return;
        }
        if (lower === "y") {
          event.preventDefault();
          state.redo();
          return;
        }
        if (lower === "d") {
          event.preventDefault();
          state.duplicateSelection();
          return;
        }
        if (lower === "g" && event.shiftKey) {
          event.preventDefault();
          state.ungroupSelection();
          return;
        }
        if (lower === "g") {
          event.preventDefault();
          state.groupSelection();
          return;
        }
        if (lower === "k") {
          event.preventDefault();
          state.setSearchOpen(true);
          return;
        }
        if (lower === "e") {
          event.preventDefault();
          state.setExportOpen(true);
          return;
        }
        if (lower === "s") {
          event.preventDefault();
          void persistenceService
            .saveAs(state.doc)
            .then((path) => {
              if (path) toast.success("Projeto salvo");
            })
            .catch((error: unknown) => {
              toast.error(error instanceof Error ? error.message : "Não foi possível salvar");
            });
          return;
        }
        if (lower === "l" && event.shiftKey) {
          event.preventDefault();
          const dark = document.documentElement.classList.contains("dark");
          state.updateSettings({ theme: dark ? "light" : "dark" });
          return;
        }
        if (lower === "i" && event.shiftKey) {
          event.preventDefault();
          state.toggleInspector();
          return;
        }
        if (key === "]") {
          event.preventDefault();
          state.reorderSelection("front");
          return;
        }
        if (key === "[") {
          event.preventDefault();
          state.reorderSelection("back");
          return;
        }
        if (key === "0") {
          event.preventDefault();
          const size = stageSize();
          state.zoomAt(1, { x: size.width / 2, y: size.height / 2 });
          return;
        }
        if (key === "=" || key === "+") {
          event.preventDefault();
          const size = stageSize();
          state.zoomAt(state.viewport.zoom * 1.2, { x: size.width / 2, y: size.height / 2 });
          return;
        }
        if (key === "-") {
          event.preventDefault();
          const size = stageSize();
          state.zoomAt(state.viewport.zoom / 1.2, { x: size.width / 2, y: size.height / 2 });
          return;
        }
        if (key === "Enter") {
          event.preventDefault();
          const page = activePageOf(state.doc);
          const frame = page.rootIds.map((id) => page.nodes[id]).find((node) => node?.type === "frame");
          if (frame) state.setPreview(frame.id);
          return;
        }
        return;
      }

      if (event.shiftKey && key === "1") {
        event.preventDefault();
        state.fitToScreen(stageSize());
        return;
      }
      if (event.shiftKey && key === "0") {
        event.preventDefault();
        const size = stageSize();
        state.zoomAt(1, { x: size.width / 2, y: size.height / 2 });
        return;
      }
      if (event.shiftKey && key === "/") {
        event.preventDefault();
        state.setShortcutsOpen(true);
        return;
      }

      if (key === "Delete" || key === "Backspace") {
        if (state.selection.length > 0) {
          event.preventDefault();
          state.deleteSelection();
        }
        return;
      }

      if (key === "Escape") {
        if (state.previewFrameId) {
          state.setPreview(null);
          return;
        }
        if (state.editingTextId) {
          state.setEditingText(null);
          return;
        }
        state.clearSelection();
        state.setSearchOpen(false);
        return;
      }

      if (key === "Enter") {
        const page = activePageOf(state.doc);
        const node = state.selection.length === 1 ? page.nodes[state.selection[0]] : null;
        if (node?.type === "text") {
          event.preventDefault();
          state.setEditingText(node.id);
        }
        return;
      }

      if (key.startsWith("Arrow")) {
        if (state.selection.length === 0) return;
        event.preventDefault();
        const step = event.shiftKey ? 10 : 1;
        const page = activePageOf(state.doc);
        const ids = topLevelIds(page.id, state.selection);
        state.updateDoc((draft) => {
          const draftPage = activePageOf(draft);
          for (const id of ids) {
            const node = draftPage.nodes[id];
            if (!node || node.locked) continue;
            if (key === "ArrowLeft") node.x -= step;
            if (key === "ArrowRight") node.x += step;
            if (key === "ArrowUp") node.y -= step;
            if (key === "ArrowDown") node.y += step;
          }
        });
        return;
      }

      if (lower === "g" && !event.shiftKey) {
        state.updateSettings({ grid: !state.settings.grid });
        return;
      }

      const tool = TOOL_KEYS[lower];
      if (tool && !event.altKey) {
        state.setTool(tool);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
