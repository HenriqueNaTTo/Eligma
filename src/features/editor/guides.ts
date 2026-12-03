import type { Page, SceneNode } from "@/core/domain/types";
import {
  snapValue,
  unionBounds,
  worldBounds,
  type Point,
  type Rect,
  type SnapCandidate,
} from "@/core/domain/geometry";

export interface SnapGuides {
  x: number[];
  y: number[];
}

export interface MoveSnap {
  delta: Point;
  guides: SnapGuides;
}

const SNAP_THRESHOLD_PX = 6;

function isInsideSelection(page: Page, id: string, selected: Set<string>): boolean {
  if (selected.has(id)) return true;
  let current = page.nodes[id];
  let guard = 0;
  while (current?.parentId && guard < 256) {
    if (selected.has(current.parentId)) return true;
    current = page.nodes[current.parentId];
    guard += 1;
  }
  return false;
}

/**
 * Ajusta o movimento da seleção contra bordas/centros dos demais elementos e
 * contra a grade. Os candidatos internos à seleção são ignorados.
 */
export function snapMove(
  page: Page,
  movingIds: string[],
  delta: Point,
  zoom: number,
  options: { snap: boolean; grid: number; movingBounds?: Rect },
): MoveSnap {
  if (!options.snap || movingIds.length === 0) return { delta, guides: { x: [], y: [] } };

  const selected = new Set(movingIds);
  const movingRects = movingIds
    .map((id) => page.nodes[id])
    .filter((node): node is SceneNode => Boolean(node))
    .map((node) => worldBounds(page.nodes, node));
  const moving = options.movingBounds ?? unionBounds(movingRects);
  if (!moving) return { delta, guides: { x: [], y: [] } };

  const xs: SnapCandidate[] = [];
  const ys: SnapCandidate[] = [];
  for (const node of Object.values(page.nodes)) {
    if (!node.visible || isInsideSelection(page, node.id, selected)) continue;
    const bounds = worldBounds(page.nodes, node);
    xs.push({ value: bounds.x, kind: "edge" });
    xs.push({ value: bounds.x + bounds.width / 2, kind: "center" });
    xs.push({ value: bounds.x + bounds.width, kind: "edge" });
    ys.push({ value: bounds.y, kind: "edge" });
    ys.push({ value: bounds.y + bounds.height / 2, kind: "center" });
    ys.push({ value: bounds.y + bounds.height, kind: "edge" });
  }

  const threshold = SNAP_THRESHOLD_PX / Math.max(0.1, zoom);
  const adjusted = { ...delta };
  const guides: SnapGuides = { x: [], y: [] };

  const movingXs = [moving.x + delta.x, moving.x + moving.width / 2 + delta.x, moving.x + moving.width + delta.x];
  const movingYs = [moving.y + delta.y, moving.y + moving.height / 2 + delta.y, moving.y + moving.height + delta.y];

  let bestX = { distance: threshold + 1, adjust: 0, value: 0 };
  for (const value of movingXs) {
    const result = snapValue(value, xs, threshold);
    if (result.guide && Math.abs(result.delta) < bestX.distance) {
      bestX = { distance: Math.abs(result.delta), adjust: result.delta, value: result.guide.value };
    }
  }
  let bestY = { distance: threshold + 1, adjust: 0, value: 0 };
  for (const value of movingYs) {
    const result = snapValue(value, ys, threshold);
    if (result.guide && Math.abs(result.delta) < bestY.distance) {
      bestY = { distance: Math.abs(result.delta), adjust: result.delta, value: result.guide.value };
    }
  }

  if (bestX.distance <= threshold) {
    adjusted.x += bestX.adjust;
    guides.x.push(bestX.value);
  } else if (options.grid > 0) {
    const snapped = Math.round((moving.x + delta.x) / options.grid) * options.grid;
    adjusted.x += snapped - (moving.x + delta.x);
  }
  if (bestY.distance <= threshold) {
    adjusted.y += bestY.adjust;
    guides.y.push(bestY.value);
  } else if (options.grid > 0) {
    const snapped = Math.round((moving.y + delta.y) / options.grid) * options.grid;
    adjusted.y += snapped - (moving.y + delta.y);
  }

  return { delta: adjusted, guides };
}

export function snapScalar(value: number, zoom: number, grid: number, enabled: boolean): number {
  if (!enabled) return Math.round(value * 10) / 10;
  const threshold = SNAP_THRESHOLD_PX / Math.max(0.1, zoom);
  if (grid > 0 && Math.abs(value - Math.round(value / grid) * grid) <= threshold) {
    return Math.round(value / grid) * grid;
  }
  return Math.round(value * 10) / 10;
}

export function selectionScreenBounds(
  bounds: Rect,
  viewport: { x: number; y: number; zoom: number },
): Rect {
  return {
    x: bounds.x * viewport.zoom + viewport.x,
    y: bounds.y * viewport.zoom + viewport.y,
    width: bounds.width * viewport.zoom,
    height: bounds.height * viewport.zoom,
  };
}
