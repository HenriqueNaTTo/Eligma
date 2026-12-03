import type { SceneNode, Viewport } from "./types";

export interface Point {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Matriz afim 2D: [a c e; b d f; 0 0 1]. */
export interface Matrix {
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
  f: number;
}

export const IDENTITY: Matrix = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };

/** Compõe `left` depois de `right` (right é aplicado primeiro). */
export function multiply(left: Matrix, right: Matrix): Matrix {
  return {
    a: left.a * right.a + left.c * right.b,
    b: left.b * right.a + left.d * right.b,
    c: left.a * right.c + left.c * right.d,
    d: left.b * right.c + left.d * right.d,
    e: left.a * right.e + left.c * right.f + left.e,
    f: left.b * right.e + left.d * right.f + left.f,
  };
}

export function translation(x: number, y: number): Matrix {
  return { a: 1, b: 0, c: 0, d: 1, e: x, f: y };
}

export function rotation(radians: number, originX = 0, originY = 0): Matrix {
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  return {
    a: cos,
    b: sin,
    c: -sin,
    d: cos,
    e: originX - cos * originX + sin * originY,
    f: originY - sin * originX - cos * originY,
  };
}

export function applyMatrix(matrix: Matrix, point: Point): Point {
  return {
    x: matrix.a * point.x + matrix.c * point.y + matrix.e,
    y: matrix.b * point.x + matrix.d * point.y + matrix.f,
  };
}

export function invert(matrix: Matrix): Matrix {
  const determinant = matrix.a * matrix.d - matrix.b * matrix.c;
  if (Math.abs(determinant) < 1e-9) return IDENTITY;
  const a = matrix.d / determinant;
  const b = -matrix.b / determinant;
  const c = -matrix.c / determinant;
  const d = matrix.a / determinant;
  return {
    a,
    b,
    c,
    d,
    e: -(a * matrix.e + c * matrix.f),
    f: -(b * matrix.e + d * matrix.f),
  };
}

/** Matriz local -> pai: translação até x/y e rotação em torno do centro. */
export function localMatrix(node: Pick<SceneNode, "x" | "y" | "width" | "height" | "rotation">): Matrix {
  const centerX = node.width / 2;
  const centerY = node.height / 2;
  return multiply(
    translation(node.x + centerX, node.y + centerY),
    multiply(rotation((node.rotation * Math.PI) / 180), translation(-centerX, -centerY)),
  );
}

/** Matriz local -> documento (percorre os ancestrais). */
export function worldMatrix(
  nodes: Record<string, SceneNode>,
  nodeId: string,
  rootIds?: string[],
): Matrix {
  const chain: SceneNode[] = [];
  let current: SceneNode | undefined = nodes[nodeId];
  let guard = 0;
  while (current && guard < 256) {
    chain.push(current);
    const parentId: string | null = current.parentId;
    if (!parentId) break;
    current = nodes[parentId];
    guard += 1;
  }
  let matrix = IDENTITY;
  for (let index = chain.length - 1; index >= 0; index -= 1) {
    matrix = multiply(matrix, localMatrix(chain[index]));
  }
  // Frames soltos em uma página sem nó raiz customizado começam na origem.
  if (!rootIds || rootIds.length === 0) return matrix;
  return matrix;
}

export function worldPoint(
  nodes: Record<string, SceneNode>,
  nodeId: string,
  point: Point,
): Point {
  return applyMatrix(worldMatrix(nodes, nodeId), point);
}

export function localPoint(
  nodes: Record<string, SceneNode>,
  nodeId: string,
  point: Point,
): Point {
  return applyMatrix(invert(worldMatrix(nodes, nodeId)), point);
}

export function nodeCorners(node: SceneNode): Point[] {
  return [
    { x: 0, y: 0 },
    { x: node.width, y: 0 },
    { x: node.width, y: node.height },
    { x: 0, y: node.height },
  ];
}

export function nodeWorldCorners(nodes: Record<string, SceneNode>, node: SceneNode): Point[] {
  const matrix = worldMatrix(nodes, node.id);
  return nodeCorners(node).map((corner) => applyMatrix(matrix, corner));
}

export function worldBounds(nodes: Record<string, SceneNode>, node: SceneNode): Rect {
  const corners = nodeWorldCorners(nodes, node);
  const xs = corners.map((corner) => corner.x);
  const ys = corners.map((corner) => corner.y);
  return boundsOf(xs, ys);
}

export function boundsOf(xs: number[], ys: number[]): Rect {
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const maxX = Math.max(...xs);
  const maxY = Math.max(...ys);
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

export function unionBounds(rects: Rect[]): Rect | null {
  if (rects.length === 0) return null;
  const xs: number[] = [];
  const ys: number[] = [];
  for (const rect of rects) {
    xs.push(rect.x, rect.x + rect.width);
    ys.push(rect.y, rect.y + rect.height);
  }
  return boundsOf(xs, ys);
}

export function rectContains(rect: Rect, point: Point): boolean {
  return (
    point.x >= rect.x &&
    point.x <= rect.x + rect.width &&
    point.y >= rect.y &&
    point.y <= rect.y + rect.height
  );
}

export function rectsIntersect(a: Rect, b: Rect): boolean {
  return !(
    a.x + a.width < b.x ||
    b.x + b.width < a.x ||
    a.y + a.height < b.y ||
    b.y + b.height < a.y
  );
}

export function normalizeRect(start: Point, end: Point): Rect {
  const x = Math.min(start.x, end.x);
  const y = Math.min(start.y, end.y);
  return {
    x,
    y,
    width: Math.abs(end.x - start.x),
    height: Math.abs(end.y - start.y),
  };
}

export function hitTestNode(
  nodes: Record<string, SceneNode>,
  node: SceneNode,
  worldPointValue: Point,
): boolean {
  if (!node.visible) return false;
  const local = applyMatrix(invert(worldMatrix(nodes, node.id)), worldPointValue);
  if (node.type === "ellipse") {
    const rx = node.width / 2;
    const ry = node.height / 2;
    if (rx <= 0 || ry <= 0) return false;
    const dx = (local.x - rx) / rx;
    const dy = (local.y - ry) / ry;
    return dx * dx + dy * dy <= 1;
  }
  return local.x >= 0 && local.y >= 0 && local.x <= node.width && local.y <= node.height;
}

/** Nó mais profundo sob o ponto, respeitando visibilidade e bloqueio. */
export function pickNode(
  nodes: Record<string, SceneNode>,
  rootIds: string[],
  point: Point,
  options: { ignoreLocked?: boolean; deep?: boolean } = {},
): SceneNode | null {
  const visit = (id: string): SceneNode | null => {
    const node = nodes[id];
    if (!node || !node.visible) return null;
    if (options.ignoreLocked && node.locked) return null;
    for (let index = node.children.length - 1; index >= 0; index -= 1) {
      const found = visit(node.children[index]);
      if (found) return found;
    }
    if (!hitTestNode(nodes, node, point)) return null;
    return node;
  };

  for (let index = rootIds.length - 1; index >= 0; index -= 1) {
    const found = visit(rootIds[index]);
    if (found) {
      if (options.deep) return found;
      // Para grupos/frames, seleciona o próprio container quando o clique não
      // veio de um duplo clique (o editor decide com `deep`).
      return found;
    }
  }
  return null;
}

export function nodesInRect(
  nodes: Record<string, SceneNode>,
  rootIds: string[],
  rect: Rect,
): SceneNode[] {
  const found: SceneNode[] = [];
  const visit = (id: string) => {
    const node = nodes[id];
    if (!node || !node.visible) return;
    const bounds = worldBounds(nodes, node);
    if (rectsIntersect(bounds, rect)) found.push(node);
    for (const childId of node.children) visit(childId);
  };
  rootIds.forEach(visit);
  return found;
}

export function toViewport(viewport: Viewport, point: Point): Point {
  return { x: point.x * viewport.zoom + viewport.x, y: point.y * viewport.zoom + viewport.y };
}

export function fromViewport(viewport: Viewport, point: Point): Point {
  return { x: (point.x - viewport.x) / viewport.zoom, y: (point.y - viewport.y) / viewport.zoom };
}

export function clampZoom(zoom: number): number {
  return Math.min(8, Math.max(0.05, zoom));
}

export function fitViewport(
  bounds: Rect | null,
  viewportSize: { width: number; height: number },
  padding = 64,
): Viewport {
  if (!bounds || viewportSize.width <= 0 || viewportSize.height <= 0) {
    return { x: 0, y: 0, zoom: 1 };
  }
  const zoom = clampZoom(
    Math.min(
      (viewportSize.width - padding * 2) / Math.max(1, bounds.width),
      (viewportSize.height - padding * 2) / Math.max(1, bounds.height),
    ),
  );
  return {
    zoom,
    x: viewportSize.width / 2 - (bounds.x + bounds.width / 2) * zoom,
    y: viewportSize.height / 2 - (bounds.y + bounds.height / 2) * zoom,
  };
}

/** Converte um delta do documento para o espaço local do pai do nó. */
export function worldDeltaToLocal(
  nodes: Record<string, SceneNode>,
  node: SceneNode,
  delta: Point,
): Point {
  const parent = node.parentId ? nodes[node.parentId] : null;
  if (!parent) return delta;
  const matrix = worldMatrix(nodes, parent.id);
  const inverse = invert(matrix);
  const origin = applyMatrix(inverse, { x: 0, y: 0 });
  const moved = applyMatrix(inverse, delta);
  return { x: moved.x - origin.x, y: moved.y - origin.y };
}

export function angleBetween(center: Point, point: Point): number {
  return (Math.atan2(point.y - center.y, point.x - center.x) * 180) / Math.PI;
}

export interface SnapCandidate {
  value: number;
  kind: "edge" | "center" | "grid";
}

export interface SnapResult {
  delta: number;
  guide?: { axis: "x" | "y"; value: number };
}

/** Snap de um valor (borda ou centro) contra candidatos. */
export function snapValue(
  value: number,
  candidates: SnapCandidate[],
  threshold: number,
): SnapResult {
  let best: SnapResult = { delta: 0 };
  let bestDistance = threshold + 1;
  for (const candidate of candidates) {
    const distance = Math.abs(value - candidate.value);
    if (distance < threshold && distance < bestDistance) {
      bestDistance = distance;
      best = {
        delta: candidate.value - value,
        guide: candidate.kind === "grid" ? undefined : { axis: "x", value: candidate.value },
      };
    }
  }
  return best;
}

export function buildSnapCandidates(
  nodes: Record<string, SceneNode>,
  rootIds: string[],
  excludeId: string,
): { xs: SnapCandidate[]; ys: SnapCandidate[] } {
  const xs: SnapCandidate[] = [];
  const ys: SnapCandidate[] = [];
  const visit = (id: string) => {
    const node = nodes[id];
    if (!node || !node.visible || id === excludeId) return;
    const bounds = worldBounds(nodes, node);
    xs.push({ value: bounds.x, kind: "edge" });
    xs.push({ value: bounds.x + bounds.width / 2, kind: "center" });
    xs.push({ value: bounds.x + bounds.width, kind: "edge" });
    ys.push({ value: bounds.y, kind: "edge" });
    ys.push({ value: bounds.y + bounds.height / 2, kind: "center" });
    ys.push({ value: bounds.y + bounds.height, kind: "edge" });
    for (const childId of node.children) visit(childId);
  };
  rootIds.forEach(visit);
  return { xs, ys };
}

export function roundTo(value: number, step = 1): number {
  return Math.round(value / step) * step;
}
