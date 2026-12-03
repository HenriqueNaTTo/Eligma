import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  AlignCenter,
  AlignHorizontalJustifyCenter,
  AlignVerticalJustifyCenter,
  Box,
  ClipboardCopy,
  Component,
  Copy,
  Grid3X3,
  Layers,
  Magnet,
  Maximize2,
  Minus,
  MousePointer2,
  Plus,
  Scan,
  Trash2,
  Ungroup,
} from "lucide-react";
import { activePageOf, useActivePage, useEligmaStore } from "@/core/store";
import {
  angleBetween,
  fromViewport,
  invert,
  nodesInRect,
  normalizeRect,
  pickNode,
  unionBounds,
  worldBounds,
  worldDeltaToLocal,
  worldMatrix,
  type Point,
  type Rect as GeoRect,
} from "@/core/domain/geometry";
import { ancestorsOf, appendNode } from "@/core/domain/scene";
import { DEFAULT_TEXT } from "@/core/domain/factories";
import { applyConstraintToChild } from "@/core/domain/layout";
import {
  createEllipse,
  createFrame,
  createImage,
  createLine,
  createPath,
  createPolygon,
  createRect,
  createText,
  lineStroke,
  solidPaint,
} from "@/core/domain/factories";
import { defaultPresetForMode } from "@/core/domain/presets";
import { registerComponent } from "@/core/domain/components";
import { persistenceService } from "@/core/persistence/service";
import { assetFromFile } from "@/core/import/image";
import type { EligmaDocument, Page, SceneNode, ToolId } from "@/core/domain/types";
import { cn } from "@/lib/utils";
import { SceneView } from "./NodeView";
import { SelectionOverlay } from "./SelectionOverlay";
import { Rulers } from "./Rulers";
import { Minimap } from "./Minimap";
import { snapMove, snapScalar, type SnapGuides } from "./guides";
import { TextEditorOverlay } from "@/features/text/TextEditorOverlay";

interface DragSessionBase {
  pushed?: boolean;
}

type DragSession =
  | (DragSessionBase & {
      kind: "pan";
      startClient: Point;
      startViewport: { x: number; y: number; zoom: number };
    })
  | (DragSessionBase & {
      kind: "move";
      startWorld: Point;
      startBounds: GeoRect;
      ids: string[];
      base: Map<string, Point>;
    })
  | (DragSessionBase & {
      kind: "marquee";
      startScreen: Point;
      startWorld: Point;
      currentScreen: Point;
      additive: boolean;
    })
  | (DragSessionBase & {
      kind: "create";
      tool: ToolId;
      startScreen: Point;
      startWorld: Point;
      currentScreen: Point;
      parentId: string | null;
    })
  | (DragSessionBase & {
      kind: "resize";
      handle: string;
      nodeId: string;
      startWorld: Point;
      base: { x: number; y: number; width: number; height: number; rotation: number };
      childrenBase?: Map<string, { x: number; y: number; width: number; height: number }>;
      parentBase?: { width: number; height: number };
    })
  | (DragSessionBase & {
      kind: "rotate";
      nodeId: string;
      center: Point;
      startAngle: number;
      baseRotation: number;
    });

function topLevelSelection(page: Page, ids: string[]): string[] {
  const set = new Set(ids);
  return ids.filter((id) => {
    const node = page.nodes[id];
    if (!node) return false;
    return !ancestorsOf(page, id).some((ancestor) => set.has(ancestor.id));
  });
}

function nearestFrame(page: Page, node: SceneNode | null): SceneNode | null {
  let current = node;
  let guard = 0;
  while (current && guard < 256) {
    if (current.type === "frame") return current;
    current = current.parentId ? page.nodes[current.parentId] ?? null : null;
    guard += 1;
  }
  return null;
}

function defaultRectForTool(tool: ToolId, doc: EligmaDocument): GeoRect {
  if (tool === "frame") {
    const preset = defaultPresetForMode(doc.mode);
    return { x: 0, y: 0, width: preset.width, height: preset.height };
  }
  if (tool === "text") return { x: 0, y: 0, width: 280, height: 40 };
  if (tool === "image") return { x: 0, y: 0, width: 360, height: 240 };
  if (tool === "line") return { x: 0, y: 0, width: 220, height: 1 };
  if (tool === "path") return { x: 0, y: 0, width: 220, height: 140 };
  if (tool === "ellipse") return { x: 0, y: 0, width: 160, height: 160 };
  if (tool === "polygon") return { x: 0, y: 0, width: 180, height: 180 };
  return { x: 0, y: 0, width: 240, height: 160 };
}

function buildNode(tool: ToolId, rect: GeoRect, frameIndex: number): SceneNode | null {
  const { x, y, width, height } = rect;
  switch (tool) {
    case "frame":
      return createFrame(x, y, width, height, {
        name: `Frame ${frameIndex}`,
        fills: [solidPaint("#11151d")],
      });
    case "rect":
      return createRect(x, y, width, height);
    case "ellipse":
      return createEllipse(x, y, width, height);
    case "line":
      return createLine(x, y, width, height, { strokes: [lineStroke("#e2e8f0", 2)] });
    case "polygon":
      return createPolygon(x, y, width, height);
    case "path":
      return createPath(x, y, width, height);
    case "text":
      return createText(x, y, Math.max(40, width), Math.max(24, height), "Texto", {
        name: "Texto",
        text: { ...DEFAULT_TEXT, content: "Texto", color: "#f5f5f5", autoHeight: true },
      });
    case "image":
      return null;
    default:
      return null;
  }
}

export function EditorStage() {
  const page = useActivePage();
  const doc = useEligmaStore((state) => state.doc);
  const viewport = useEligmaStore((state) => state.viewport);
  const tool = useEligmaStore((state) => state.tool);
  const selection = useEligmaStore((state) => state.selection);
  const settings = useEligmaStore((state) => state.settings);
  const editingTextId = useEligmaStore((state) => state.editingTextId);
  const setSelection = useEligmaStore((state) => state.setSelection);
  const toggleSelection = useEligmaStore((state) => state.toggleSelection);
  const setViewport = useEligmaStore((state) => state.setViewport);
  const zoomAt = useEligmaStore((state) => state.zoomAt);
  const fitToScreen = useEligmaStore((state) => state.fitToScreen);
  const setEditingText = useEligmaStore((state) => state.setEditingText);
  const setTemplatesOpen = useEligmaStore((state) => state.setTemplatesOpen);
  const updateDoc = useEligmaStore((state) => state.updateDoc);
  const updateSettings = useEligmaStore((state) => state.updateSettings);

  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragSession | null>(null);
  const spaceRef = useRef(false);
  const hoverRef = useRef<SceneNode | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [drag, setDrag] = useState<DragSession | null>(null);
  const [guides, setGuides] = useState<SnapGuides>({ x: [], y: [] });
  const [hover, setHover] = useState<SceneNode | null>(null);
  const [menu, setMenu] = useState<{ screen: Point } | null>(null);
  const [fitted, setFitted] = useState(false);
  const lastDocId = useRef(doc.id);
  const lastPageId = useRef(page.id);

  const selectedNodes = useMemo(
    () => selection.map((id) => page.nodes[id]).filter((node): node is SceneNode => Boolean(node)),
    [selection, page.nodes],
  );

  const selectionWorld = useMemo(() => {
    const rects = selectedNodes.map((node) => worldBounds(page.nodes, node));
    return unionBounds(rects);
  }, [selectedNodes, page.nodes]);

  const single = selectedNodes.length === 1 ? selectedNodes[0] : null;

  const selectionScreen = selectionWorld
    ? {
        x: selectionWorld.x * viewport.zoom + viewport.x,
        y: selectionWorld.y * viewport.zoom + viewport.y,
        width: selectionWorld.width * viewport.zoom,
        height: selectionWorld.height * viewport.zoom,
      }
    : null;

  const hoverScreen = hover
    ? (() => {
        const bounds = worldBounds(page.nodes, hover);
        return {
          x: bounds.x * viewport.zoom + viewport.x,
          y: bounds.y * viewport.zoom + viewport.y,
          width: bounds.width * viewport.zoom,
          height: bounds.height * viewport.zoom,
        };
      })()
    : null;

  const containerPoint = useCallback((clientX: number, clientY: number): Point => {
    const rect = containerRef.current?.getBoundingClientRect();
    return { x: clientX - (rect?.left ?? 0), y: clientY - (rect?.top ?? 0) };
  }, []);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      setSize({ width: element.clientWidth, height: element.clientHeight });
    });
    observer.observe(element);
    setSize({ width: element.clientWidth, height: element.clientHeight });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!fitted && size.width > 0 && size.height > 0 && page.rootIds.length > 0) {
      setFitted(true);
      fitToScreen(size);
    }
  }, [fitted, fitToScreen, page.rootIds.length, size]);

  useEffect(() => {
    if (lastDocId.current === doc.id) return;
    lastDocId.current = doc.id;
    if (size.width > 0 && size.height > 0) fitToScreen(size);
    // Ao abrir outro documento, centraliza o conteúdo carregado.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc.id]);

  useEffect(() => {
    if (lastPageId.current === page.id) return;
    lastPageId.current = page.id;
    if (size.width > 0 && size.height > 0) fitToScreen(size);
    // Ao trocar de página, centraliza os frames da página nova.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page.id]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code === "Space") spaceRef.current = true;
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.code === "Space") spaceRef.current = false;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const onWheel = (event: WheelEvent) => {
      const state = useEligmaStore.getState();
      const rect = element.getBoundingClientRect();
      const point = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault();
        const factor = Math.exp(-event.deltaY * 0.0018);
        state.zoomAt(state.viewport.zoom * factor, point);
      } else {
        event.preventDefault();
        state.setViewport({
          x: state.viewport.x - event.deltaX,
          y: state.viewport.y - event.deltaY,
          zoom: state.viewport.zoom,
        });
      }
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, []);

  const beginSession = useCallback(
    (session: DragSession) => {
      dragRef.current = session;
      setDrag(session);

      const handleMove = (event: PointerEvent) => {
        const state = useEligmaStore.getState();
        const current = dragRef.current;
        if (!current) return;
        const point = containerPoint(event.clientX, event.clientY);
        const world = fromViewport(state.viewport, point);

        if (current.kind === "pan") {
          state.setViewport({
            x: current.startViewport.x + (event.clientX - current.startClient.x),
            y: current.startViewport.y + (event.clientY - current.startClient.y),
            zoom: current.startViewport.zoom,
          });
          return;
        }

        if (current.kind === "marquee" || current.kind === "create") {
          const next = { ...current, currentScreen: point } as DragSession;
          dragRef.current = next;
          setDrag(next);
          return;
        }

        if (current.kind === "move") {
          const pageNow = activePageOf(state.doc);
          const rawDelta = {
            x: world.x - current.startWorld.x,
            y: world.y - current.startWorld.y,
          };
          const snapped = snapMove(pageNow, current.ids, rawDelta, state.viewport.zoom, {
            snap: state.settings.snap,
            grid: state.settings.gridSize,
            movingBounds: current.startBounds,
          });
          if (!current.pushed) {
            state.pushHistory();
            current.pushed = true;
          }
          state.updateDoc(
            (draft) => {
              const draftPage = activePageOf(draft);
              for (const id of current.ids) {
                const node = draftPage.nodes[id];
                const base = current.base.get(id);
                if (!node || !base) continue;
                const local = worldDeltaToLocal(draftPage.nodes, node, snapped.delta);
                node.x = base.x + local.x;
                node.y = base.y + local.y;
              }
            },
            { history: false },
          );
          setGuides(snapped.guides);
          return;
        }

        if (current.kind === "resize") {
          const pageNow = activePageOf(state.doc);
          const node = pageNow.nodes[current.nodeId];
          if (!node) return;
          if (node.rotation !== 0) return;
          const rawDelta = { x: world.x - current.startWorld.x, y: world.y - current.startWorld.y };
          const delta = worldDeltaToLocal(pageNow.nodes, node, rawDelta);
          let x = current.base.x;
          let y = current.base.y;
          let width = current.base.width;
          let height = current.base.height;
          const handle = current.handle;
          if (handle.includes("e")) width = current.base.width + delta.x;
          if (handle.includes("w")) {
            width = current.base.width - delta.x;
            x = current.base.x + delta.x;
          }
          if (handle.includes("s")) height = current.base.height + delta.y;
          if (handle.includes("n")) {
            height = current.base.height - delta.y;
            y = current.base.y + delta.y;
          }
          width = snapScalar(width, state.viewport.zoom, state.settings.gridSize, state.settings.snap);
          height = snapScalar(height, state.viewport.zoom, state.settings.gridSize, state.settings.snap);
          width = Math.max(1, width);
          height = Math.max(1, height);
          if (event.shiftKey && handle.length === 2 && current.base.width > 0 && current.base.height > 0) {
            const ratio = current.base.width / current.base.height;
            if (Math.abs(delta.x) > Math.abs(delta.y)) height = width / ratio;
            else width = height * ratio;
            if (handle.includes("w")) x = current.base.x + current.base.width - width;
            if (handle.includes("n")) y = current.base.y + current.base.height - height;
          }
          if (!current.pushed) {
            state.pushHistory();
            current.pushed = true;
          }
          state.updateDoc(
            (draft) => {
              const draftPage = activePageOf(draft);
              const target = draftPage.nodes[current.nodeId];
              if (!target) return;
              target.x = x;
              target.y = y;
              target.width = width;
              target.height = height;
              if (
                current.childrenBase &&
                current.parentBase &&
                (!target.layout || target.layout.mode === "none")
              ) {
                for (const [childId, childBase] of current.childrenBase) {
                  const child = draftPage.nodes[childId];
                  if (child) {
                    applyConstraintToChild(child, childBase, current.parentBase, { width, height });
                  }
                }
              }
            },
            { history: false },
          );
          return;
        }

        if (current.kind === "rotate") {
          const angle = angleBetween(current.center, world);
          let rotation = current.baseRotation + angle - current.startAngle;
          if (event.shiftKey) rotation = Math.round(rotation / 15) * 15;
          rotation = ((rotation + 180) % 360 + 360) % 360 - 180;
          if (!current.pushed) {
            state.pushHistory();
            current.pushed = true;
          }
          state.updateDoc(
            (draft) => {
              const target = activePageOf(draft).nodes[current.nodeId];
              if (target) target.rotation = Math.round(rotation * 10) / 10;
            },
            { history: false },
          );
        }
      };

      const handleUp = () => {
        const state = useEligmaStore.getState();
        const current = dragRef.current;
        if (current) {
          if (current.kind === "marquee") {
            const pageNow = activePageOf(state.doc);
            const worldRect = normalizeRect(
              current.startWorld,
              fromViewport(state.viewport, current.currentScreen),
            );
            const hits = nodesInRect(pageNow.nodes, pageNow.rootIds, worldRect);
            const ids = topLevelSelection(pageNow, hits.map((node) => node.id));
            if (current.additive) {
              state.setSelection([...new Set([...state.selection, ...ids])]);
            } else {
              state.setSelection(ids);
            }
          } else if (current.kind === "create") {
            void finalizeCreate(current);
          }
        }
        dragRef.current = null;
        setDrag(null);
        setGuides({ x: [], y: [] });
        window.removeEventListener("pointermove", handleMove);
        window.removeEventListener("pointerup", handleUp);
      };

      window.addEventListener("pointermove", handleMove);
      window.addEventListener("pointerup", handleUp, { once: true });
    },
    [containerPoint],
  );

  const finalizeCreate = useCallback(
    async (session: Extract<DragSession, { kind: "create" }>) => {
      const state = useEligmaStore.getState();
      const pageNow = activePageOf(state.doc);
      const endWorld = fromViewport(state.viewport, session.currentScreen);
      const screenRect = normalizeRect(session.startScreen, session.currentScreen);
      const worldRect = normalizeRect(session.startWorld, endWorld);
      let rect = worldRect;
      if (session.parentId) {
        const parent = pageNow.nodes[session.parentId];
        if (parent) {
          const matrix = invert(worldMatrix(pageNow.nodes, parent.id));
          const localStart = applyMatrixSafe(matrix, session.startWorld);
          const localEnd = applyMatrixSafe(matrix, endWorld);
          rect = normalizeRect(localStart, localEnd);
        }
      }
      if (screenRect.width < 4 || screenRect.height < 4) {
        const fallback = defaultRectForTool(session.tool, state.doc);
        rect = { ...fallback, x: rect.x, y: rect.y };
      }
      const fallback = defaultRectForTool(session.tool, state.doc);
      if (rect.width < 2) rect.width = fallback.width;
      if (rect.height < 2) rect.height = fallback.height;

      if (session.tool === "image") {
        const asset = await persistenceService.importImage();
        if (!asset) {
          state.setTool("select");
          return;
        }
        const maxWidth = 520;
        const ratio = asset.height / Math.max(1, asset.width);
        const width = Math.min(maxWidth, Math.max(120, rect.width < 20 ? maxWidth : rect.width));
        const height = Math.max(60, width * ratio);
        const node = createImage(rect.x, rect.y, width, height, asset.id, { name: asset.name });
        state.updateDoc((draft) => {
          draft.assets[asset.id] = asset;
          appendNode(activePageOf(draft), node, session.parentId);
        });
        state.setSelection([node.id]);
        state.setTool("select");
        return;
      }

      const node = buildNode(session.tool, rect, pageNow.rootIds.length + 1);
      if (!node) {
        state.setTool("select");
        return;
      }
      state.addNode(node, session.parentId);
      if (node.type === "text") state.setEditingText(node.id);
      state.setTool("select");
    },
    [],
  );

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button === 2) return;
    setMenu(null);
    const point = containerPoint(event.clientX, event.clientY);
    const world = fromViewport(viewport, point);
    const target = event.target as HTMLElement;
    const handleElement = target.closest("[data-handle]") as HTMLElement | null;

    if (handleElement && single) {
      const handle = handleElement.dataset.handle ?? "";
      if (handle === "rotate") {
        const bounds = worldBounds(page.nodes, single);
        const center = { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 };
        beginSession({
          kind: "rotate",
          nodeId: single.id,
          center,
          startAngle: angleBetween(center, world),
          baseRotation: single.rotation,
        });
      } else if (handle) {
        const childrenBase = new Map<string, { x: number; y: number; width: number; height: number }>();
        if (single.type === "frame" || single.type === "group") {
          for (const childId of single.children) {
            const child = page.nodes[childId];
            if (child) childrenBase.set(childId, { x: child.x, y: child.y, width: child.width, height: child.height });
          }
        }
        beginSession({
          kind: "resize",
          handle,
          nodeId: single.id,
          startWorld: world,
          base: { x: single.x, y: single.y, width: single.width, height: single.height, rotation: single.rotation },
          childrenBase: childrenBase.size > 0 ? childrenBase : undefined,
          parentBase: { width: single.width, height: single.height },
        });
      }
      return;
    }

    if (event.button === 1 || spaceRef.current || tool === "hand" || (event.altKey && tool === "select")) {
      event.preventDefault();
      beginSession({
        kind: "pan",
        startClient: { x: event.clientX, y: event.clientY },
        startViewport: viewport,
      });
      return;
    }

    if (tool === "zoom") {
      zoomAt(viewport.zoom * (event.shiftKey ? 0.8 : 1.25), point);
      return;
    }

    if (tool !== "select") {
      const hit = pickNode(page.nodes, page.rootIds, world, { deep: true });
      const frame = nearestFrame(page, hit);
      const parentId = frame ? frame.id : null;
      beginSession({
        kind: "create",
        tool,
        startScreen: point,
        startWorld: world,
        currentScreen: point,
        parentId,
      });
      return;
    }

    const hit = pickNode(page.nodes, page.rootIds, world, { ignoreLocked: false });
    if (hit) {
      if (event.shiftKey) {
        toggleSelection(hit.id);
        return;
      }
      const alreadySelected = selection.includes(hit.id);
      const ids = alreadySelected ? selection : [hit.id];
      if (!alreadySelected) setSelection([hit.id]);
      const pageNow = activePageOf(useEligmaStore.getState().doc);
      const moveIds = topLevelSelection(pageNow, ids);
      const base = new Map<string, Point>();
      let startBounds: GeoRect | null = null;
      for (const id of moveIds) {
        const node = pageNow.nodes[id];
        if (!node) continue;
        base.set(id, { x: node.x, y: node.y });
      }
      startBounds = unionBounds(
        moveIds
          .map((id) => pageNow.nodes[id])
          .filter((node): node is SceneNode => Boolean(node))
          .map((node) => worldBounds(pageNow.nodes, node)),
      );
      if (startBounds) {
        beginSession({
          kind: "move",
          startWorld: world,
          startBounds,
          ids: moveIds,
          base,
        });
      }
      return;
    }

    if (!event.shiftKey) setSelection([]);
    beginSession({
      kind: "marquee",
      startScreen: point,
      startWorld: world,
      currentScreen: point,
      additive: event.shiftKey,
    });
  };

  const onDoubleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const point = containerPoint(event.clientX, event.clientY);
    const world = fromViewport(viewport, point);
    const hit = pickNode(page.nodes, page.rootIds, world, { deep: true });
    if (!hit) return;
    if (hit.type === "text") {
      setSelection([hit.id]);
      setEditingText(hit.id);
      return;
    }
    if (hit.type === "frame") {
      const bounds = worldBounds(page.nodes, hit);
      const zoom = Math.min(2, Math.max(0.1, Math.min(size.width / (bounds.width + 120), size.height / (bounds.height + 120))));
      setViewport({
        zoom,
        x: size.width / 2 - (bounds.x + bounds.width / 2) * zoom,
        y: size.height / 2 - (bounds.y + bounds.height / 2) * zoom,
      });
    }
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current) return;
    const point = containerPoint(event.clientX, event.clientY);
    const world = fromViewport(viewport, point);
    const hit = pickNode(page.nodes, page.rootIds, world, { deep: true });
    if (hit?.id !== hoverRef.current?.id) {
      hoverRef.current = hit;
      setHover(hit);
    }
  };

  const onContextMenu = (event: React.MouseEvent<HTMLDivElement>) => {
    event.preventDefault();
    const point = containerPoint(event.clientX, event.clientY);
    const world = fromViewport(viewport, point);
    const hit = pickNode(page.nodes, page.rootIds, world, { deep: false });
    if (hit && !selection.includes(hit.id)) setSelection([hit.id]);
    setMenu({ screen: point });
  };

  const onDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const files = Array.from(event.dataTransfer.files).filter((file) => file.type.startsWith("image/"));
    if (files.length === 0) return;
    const point = containerPoint(event.clientX, event.clientY);
    const world = fromViewport(viewport, point);
    const hit = pickNode(page.nodes, page.rootIds, world, { deep: true });
    const frame = nearestFrame(page, hit);
    const state = useEligmaStore.getState();
    const pageNow = activePageOf(state.doc);
    const parentId = frame?.id ?? null;
    const localPoint = parentId
      ? applyMatrixSafe(invert(worldMatrix(pageNow.nodes, parentId)), world)
      : world;
    let offset = 0;
    for (const file of files) {
      const asset = await assetFromFile(file);
      const maxWidth = 420;
      const ratio = asset.height / Math.max(1, asset.width);
      const width = Math.min(maxWidth, Math.max(80, asset.width));
      const node = createImage(localPoint.x + offset, localPoint.y + offset, width, width * ratio, asset.id, {
        name: asset.name,
      });
      state.updateDoc((draft) => {
        draft.assets[asset.id] = asset;
        appendNode(activePageOf(draft), node, parentId);
      });
      offset += 24;
    }
    toast.success(files.length === 1 ? "Imagem importada" : `${files.length} imagens importadas`);
  };

  const contextActions = useMemo(() => {
    const state = useEligmaStore.getState();
    const selected = selectedNodes;
    const onlyFrame = selected.length === 1 && selected[0].type === "frame";
    const onlyInstance = selected.length === 1 && selected[0].type === "instance";
    return [
      {
        label: "Duplicar",
        icon: Copy,
        shortcut: "Ctrl+D",
        disabled: selected.length === 0,
        run: () => state.duplicateSelection(),
      },
      {
        label: "Excluir",
        icon: Trash2,
        shortcut: "Del",
        disabled: selected.length === 0,
        run: () => state.deleteSelection(),
      },
      {
        label: "Agrupar",
        icon: Layers,
        shortcut: "Ctrl+G",
        disabled: selected.length < 2,
        run: () => state.groupSelection(),
      },
      {
        label: "Desagrupar",
        icon: Ungroup,
        shortcut: "Ctrl+Shift+G",
        disabled: selected.length === 0,
        run: () => state.ungroupSelection(),
      },
      {
        label: "Trazer para frente",
        icon: AlignHorizontalJustifyCenter,
        disabled: selected.length === 0,
        run: () => state.reorderSelection("front"),
      },
      {
        label: "Enviar para trás",
        icon: AlignVerticalJustifyCenter,
        disabled: selected.length === 0,
        run: () => state.reorderSelection("back"),
      },
      {
        label: "Criar componente",
        icon: Component,
        disabled: !onlyFrame,
        run: () => {
          const id = state.selection[0];
          if (!id) return;
          let componentId: string | null = null;
          state.updateDoc((draft) => {
            componentId = registerComponent(draft, id);
          });
          if (componentId) toast.success("Componente criado");
        },
      },
      {
        label: "Restaurar instância",
        icon: Box,
        disabled: !onlyInstance,
        run: () => {
          const id = state.selection[0];
          if (!id) return;
          state.updateDoc((draft) => {
            for (const currentPage of draft.pages) {
              const node = currentPage.nodes[id];
              if (node?.type === "instance") {
                node.overrides = {};
                return;
              }
            }
          });
        },
      },
      {
        label: "Editar texto",
        icon: MousePointer2,
        disabled: !(selected.length === 1 && selected[0].type === "text"),
        run: () => {
          const id = state.selection[0];
          if (id) state.setEditingText(id);
        },
      },
      {
        label: "Copiar CSS",
        icon: ClipboardCopy,
        disabled: selected.length === 0,
        run: () => {
          const css = selected
            .map(
              (node) =>
                `.${node.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "camada"} { position: absolute; left: ${Math.round(node.x)}px; top: ${Math.round(node.y)}px; width: ${Math.round(node.width)}px; height: ${Math.round(node.height)}px; }`,
            )
            .join("\n");
          void navigator.clipboard.writeText(css).then(() => toast.success("CSS copiado"));
        },
      },
    ];
  }, [selectedNodes]);

  const showEmpty = page.rootIds.length === 0 && !drag;

  return (
    <div
      ref={containerRef}
      data-stage
      className={cn(
        "relative h-full w-full overflow-hidden bg-canvas select-none",
        tool === "hand" || spaceRef.current ? "cursor-grab" : "cursor-default",
        drag?.kind === "pan" && "cursor-grabbing",
      )}
      style={{
        backgroundColor: page.background || "hsl(var(--canvas))",
        backgroundImage: settings.grid
          ? "radial-gradient(hsl(var(--canvas-dot)) 1px, transparent 1px)"
          : undefined,
        backgroundSize: `${Math.max(8, settings.gridSize * viewport.zoom)}px ${Math.max(8, settings.gridSize * viewport.zoom)}px`,
        backgroundPosition: `${viewport.x}px ${viewport.y}px`,
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onDoubleClick={onDoubleClick}
      onContextMenu={onContextMenu}
      onDragOver={(event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
      }}
      onDrop={(event) => void onDrop(event)}
    >
      <div
        className="absolute origin-top-left"
        style={{
          transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
          transformOrigin: "0 0",
        }}
      >
        <div
          className="absolute"
          style={{
            width: page.rootIds.length > 0 ? undefined : 1,
            height: page.rootIds.length > 0 ? undefined : 1,
          }}
        />
        <SceneView nodes={page.nodes} rootIds={page.rootIds} doc={doc} assets={doc.assets} />
      </div>

      {doc.mode === "game" && settings.safeArea
        ? page.rootIds.map((id) => {
            const node = page.nodes[id];
            if (!node || node.type !== "frame") return null;
            const bounds = worldBounds(page.nodes, node);
            const inset = Math.min(64, bounds.width / 4, bounds.height / 4);
            return (
              <div
                key={`safe-${id}`}
                className="pointer-events-none absolute border border-dashed border-primary/30"
                style={{
                  left: (bounds.x + inset) * viewport.zoom + viewport.x,
                  top: (bounds.y + inset) * viewport.zoom + viewport.y,
                  width: (bounds.width - inset * 2) * viewport.zoom,
                  height: (bounds.height - inset * 2) * viewport.zoom,
                }}
              >
                <span className="absolute left-1 top-1 text-[9px] font-medium uppercase tracking-widest text-primary/50">
                  safe area
                </span>
              </div>
            );
          })
        : null}

      {guides.x.map((value) => (
        <div
          key={`gx-${value}`}
          className="pointer-events-none absolute top-0 z-20 h-full w-px bg-primary/70"
          style={{ left: value * viewport.zoom + viewport.x }}
        />
      ))}
      {guides.y.map((value) => (
        <div
          key={`gy-${value}`}
          className="pointer-events-none absolute left-0 z-20 h-px w-full bg-primary/70"
          style={{ top: value * viewport.zoom + viewport.y }}
        />
      ))}

      <SelectionOverlay
        bounds={selectionScreen}
        rotation={0}
        zoom={viewport.zoom}
        showHandles={Boolean(single) && !single?.locked && single?.rotation === 0}
        showRotate={Boolean(single) && !single?.locked}
        label={single?.name}
        hovered={hoverScreen}
      />

      {drag?.kind === "marquee" ? (
        <div
          className="pointer-events-none absolute border border-primary bg-primary/10"
          style={rectStyle(drag.startScreen, drag.currentScreen)}
        />
      ) : null}

      {drag?.kind === "create" ? (
        <div
          className="pointer-events-none absolute border border-dashed border-primary bg-primary/5"
          style={rectStyle(drag.startScreen, drag.currentScreen)}
        >
          <span className="absolute left-1 top-1 bg-primary px-1 text-[9px] font-medium uppercase text-primary-foreground">
            {drag.tool}
          </span>
        </div>
      ) : null}

      {drag?.kind === "rotate" ? (
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-px w-full -translate-y-1/2 bg-primary/50" />
      ) : null}

      {editingTextId && page.nodes[editingTextId]?.type === "text" ? (
        <TextEditorOverlay
          node={page.nodes[editingTextId]}
          page={page}
          viewport={viewport}
          onCommit={(content) => {
            updateDoc((draft) => {
              const node = activePageOf(draft).nodes[editingTextId];
              if (node?.text) node.text.content = content;
            });
            setEditingText(null);
          }}
          onCancel={() => setEditingText(null)}
        />
      ) : null}

      {showEmpty ? (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="pointer-events-auto flex w-[340px] flex-col items-center gap-3 border border-border bg-card/90 p-6 text-center shadow-panel">
            <div className="grid h-10 w-10 place-items-center border border-border bg-background">
              <Scan className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold">Canvas vazio</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Comece com um template de jogo ou de site, ou desenhe um frame com a ferramenta F.
              </p>
            </div>
            <button
              type="button"
              className="h-8 w-full bg-primary px-3 text-xs font-medium text-primary-foreground"
              onClick={() => setTemplatesOpen(true)}
            >
              Escolher template
            </button>
          </div>
        </div>
      ) : null}

      <div className="absolute bottom-3 left-3 z-30 flex items-center gap-0.5 border border-border bg-popover/90 p-1 shadow-panel backdrop-blur">
        <button
          type="button"
          className="grid h-7 w-7 place-items-center text-muted-foreground hover:bg-accent hover:text-foreground"
          onClick={() => zoomAt(viewport.zoom / 1.25, { x: size.width / 2, y: size.height / 2 })}
          aria-label="Diminuir zoom"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          className="h-7 min-w-[52px] px-1 text-[10px] font-medium tabular-nums text-muted-foreground hover:bg-accent hover:text-foreground"
          onClick={() => zoomAt(1, { x: size.width / 2, y: size.height / 2 })}
          title="Zoom 100%"
        >
          {Math.round(viewport.zoom * 100)}%
        </button>
        <button
          type="button"
          className="grid h-7 w-7 place-items-center text-muted-foreground hover:bg-accent hover:text-foreground"
          onClick={() => zoomAt(viewport.zoom * 1.25, { x: size.width / 2, y: size.height / 2 })}
          aria-label="Aumentar zoom"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          className="grid h-7 w-7 place-items-center text-muted-foreground hover:bg-accent hover:text-foreground"
          onClick={() => fitToScreen(size)}
          aria-label="Ajustar à tela"
          title="Ajustar à tela (Shift+1)"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
        <div className="mx-0.5 h-4 w-px bg-border" />
        <button
          type="button"
          className={cn(
            "grid h-7 w-7 place-items-center hover:bg-accent",
            settings.grid ? "text-primary" : "text-muted-foreground",
          )}
          onClick={() => updateSettings({ grid: !settings.grid })}
          aria-label="Alternar grade"
          title="Grade"
        >
          <Grid3X3 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          className={cn(
            "grid h-7 w-7 place-items-center hover:bg-accent",
            settings.snap ? "text-primary" : "text-muted-foreground",
          )}
          onClick={() => updateSettings({ snap: !settings.snap })}
          aria-label="Alternar encaixe"
          title="Encaixe"
        >
          <Magnet className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          className={cn(
            "grid h-7 w-7 place-items-center hover:bg-accent",
            settings.safeArea ? "text-primary" : "text-muted-foreground",
          )}
          onClick={() => updateSettings({ safeArea: !settings.safeArea })}
          aria-label="Alternar safe area"
          title="Safe area (game)"
        >
          <AlignCenter className="h-3.5 w-3.5" />
        </button>
        <div className="mx-0.5 h-4 w-px bg-border" />
        <span className="px-1 text-[10px] text-muted-foreground">
          {page.name} · {Object.keys(page.nodes).length} camadas
        </span>
      </div>

      {settings.rulers ? <Rulers viewport={viewport} size={size} /> : null}
      {settings.minimap ? (
        <Minimap
          page={page}
          viewport={viewport}
          size={size}
          onNavigate={(world) =>
            setViewport({
              zoom: viewport.zoom,
              x: size.width / 2 - world.x * viewport.zoom,
              y: size.height / 2 - world.y * viewport.zoom,
            })
          }
        />
      ) : null}

      {menu ? (
        <>
          <div className="fixed inset-0 z-40" onPointerDown={() => setMenu(null)} />
          <div
            className="absolute z-50 w-56 border border-border bg-popover p-1 shadow-panel"
            style={{
              left: Math.min(menu.screen.x, Math.max(0, size.width - 232)),
              top: Math.min(menu.screen.y, Math.max(0, size.height - 380)),
            }}
          >
            {contextActions.map((action) => (
              <button
                key={action.label}
                type="button"
                disabled={action.disabled}
                className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-xs text-foreground hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
                onClick={() => {
                  action.run();
                  setMenu(null);
                }}
              >
                <action.icon className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="flex-1">{action.label}</span>
                {action.shortcut ? (
                  <span className="text-[9px] text-muted-foreground">{action.shortcut}</span>
                ) : null}
              </button>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

function rectStyle(start: Point, current: Point): React.CSSProperties {
  const x = Math.min(start.x, current.x);
  const y = Math.min(start.y, current.y);
  return {
    left: x,
    top: y,
    width: Math.abs(current.x - start.x),
    height: Math.abs(current.y - start.y),
  };
}

function applyMatrixSafe(
  matrix: { a: number; b: number; c: number; d: number; e: number; f: number },
  point: Point,
): Point {
  return {
    x: matrix.a * point.x + matrix.c * point.y + matrix.e,
    y: matrix.b * point.x + matrix.d * point.y + matrix.f,
  };
}

export function useSelectionName(): string | null {
  const selection = useEligmaStore((state) => state.selection);
  const page = useActivePage();
  if (selection.length === 0) return null;
  const node = page.nodes[selection[0]];
  return node?.name ?? null;
}
