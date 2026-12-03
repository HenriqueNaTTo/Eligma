import { uid } from "@/lib/utils";
import type { Page, SceneNode } from "./types";
import {
  applyMatrix,
  invert,
  nodeWorldCorners,
  unionBounds,
  worldMatrix,
  type Rect,
} from "./geometry";

export function getNode(page: Page, id: string | null | undefined): SceneNode | undefined {
  if (!id) return undefined;
  return page.nodes[id];
}

export function allNodes(page: Page): SceneNode[] {
  return Object.values(page.nodes);
}

export function childrenOf(page: Page, parentId: string | null): SceneNode[] {
  const ids = parentId ? page.nodes[parentId]?.children ?? [] : page.rootIds;
  return ids.map((id) => page.nodes[id]).filter(Boolean);
}

export function ancestorsOf(page: Page, id: string): SceneNode[] {
  const chain: SceneNode[] = [];
  let current = page.nodes[id];
  let guard = 0;
  while (current?.parentId && guard < 256) {
    const parent = page.nodes[current.parentId];
    if (!parent) break;
    chain.push(parent);
    current = parent;
    guard += 1;
  }
  return chain;
}

export function isDescendant(page: Page, ancestorId: string, nodeId: string): boolean {
  let current = page.nodes[nodeId];
  let guard = 0;
  while (current?.parentId && guard < 256) {
    if (current.parentId === ancestorId) return true;
    current = page.nodes[current.parentId];
    guard += 1;
  }
  return false;
}

export function descendantsOf(page: Page, id: string): SceneNode[] {
  const result: SceneNode[] = [];
  const visit = (nodeId: string) => {
    const node = page.nodes[nodeId];
    if (!node) return;
    for (const childId of node.children) {
      const child = page.nodes[childId];
      if (!child) continue;
      result.push(child);
      visit(childId);
    }
  };
  visit(id);
  return result;
}

export function appendNode(page: Page, node: SceneNode, parentId: string | null = null, index?: number): void {
  page.nodes[node.id] = node;
  node.parentId = parentId;
  if (parentId) {
    const parent = page.nodes[parentId];
    if (!parent) {
      delete page.nodes[node.id];
      return;
    }
    const at = index === undefined ? parent.children.length : Math.max(0, Math.min(index, parent.children.length));
    parent.children.splice(at, 0, node.id);
    return;
  }
  const at = index === undefined ? page.rootIds.length : Math.max(0, Math.min(index, page.rootIds.length));
  page.rootIds.splice(at, 0, node.id);
}

export function insertSubtree(
  page: Page,
  root: SceneNode,
  all: SceneNode[],
  parentId: string | null = null,
  index?: number,
): void {
  appendNode(page, root, parentId, index);
  for (const node of all) {
    if (node.id === root.id) continue;
    page.nodes[node.id] = node;
  }
}

export function detachNode(page: Page, id: string): SceneNode | undefined {
  const node = page.nodes[id];
  if (!node) return undefined;
  if (node.parentId) {
    const parent = page.nodes[node.parentId];
    if (parent) parent.children = parent.children.filter((childId) => childId !== id);
  } else {
    page.rootIds = page.rootIds.filter((childId) => childId !== id);
  }
  return node;
}

export function removeNode(page: Page, id: string): void {
  const node = page.nodes[id];
  if (!node) return;
  for (const childId of [...node.children]) removeNode(page, childId);
  detachNode(page, id);
  delete page.nodes[id];
}

export function removeNodes(page: Page, ids: string[]): void {
  for (const id of ids) removeNode(page, id);
}

export function worldPositionOf(page: Page, node: SceneNode): { x: number; y: number } {
  const matrix = worldMatrix(page.nodes, node.id);
  return applyMatrix(matrix, { x: node.x, y: node.y });
}

export function centerOf(page: Page, node: SceneNode): { x: number; y: number } {
  const matrix = worldMatrix(page.nodes, node.id);
  return applyMatrix(matrix, { x: node.x + node.width / 2, y: node.y + node.height / 2 });
}

export function moveNode(
  page: Page,
  id: string,
  newParentId: string | null,
  index?: number,
): boolean {
  const node = page.nodes[id];
  if (!node) return false;
  if (newParentId === id) return false;
  if (newParentId && isDescendant(page, id, newParentId)) return false;

  const center = applyMatrix(worldMatrix(page.nodes, id), { x: node.width / 2, y: node.height / 2 });
  detachNode(page, id);

  let localX = center.x - node.width / 2;
  let localY = center.y - node.height / 2;
  if (newParentId) {
    const parent = page.nodes[newParentId];
    if (!parent) return false;
    const parentMatrix = worldMatrix(page.nodes, parent.id);
    const local = applyMatrix(invert(parentMatrix), center);
    localX = local.x - node.width / 2;
    localY = local.y - node.height / 2;
  }
  node.x = localX;
  node.y = localY;
  appendNode(page, node, newParentId, index);
  return true;
}

export function duplicateNode(page: Page, id: string): string | null {
  const node = page.nodes[id];
  if (!node) return null;
  const map = new Map<string, string>();
  const cloneTree = (sourceId: string): string | null => {
    const source = page.nodes[sourceId];
    if (!source) return null;
    const children = source.children.map((childId) => cloneTree(childId)).filter(Boolean) as string[];
    const isInstance = source.type === "instance";
    const clone: SceneNode = {
      ...source,
      id: uid(source.type),
      children,
      radius: [...source.radius] as [number, number, number, number],
      fills: source.fills.map((paint) => ({ ...paint, id: uid("paint") })),
      strokes: source.strokes.map((stroke) => ({ ...stroke, id: uid("stroke"), dash: [...stroke.dash] })),
      effects: source.effects.map((effect) => ({ ...effect, id: uid("effect") })),
      layout: source.layout
        ? { ...source.layout, padding: [...source.layout.padding] as [number, number, number, number] }
        : null,
      text: source.text ? { ...source.text } : undefined,
      image: source.image ? { ...source.image } : undefined,
      path: source.path
        ? { points: source.path.points.map((point) => ({ ...point })), closed: source.path.closed }
        : undefined,
      interactions: [],
      isComponent: false,
      componentId: isInstance ? source.componentId : undefined,
      componentName: isInstance ? source.componentName : undefined,
      overrides:
        isInstance && source.overrides
          ? Object.fromEntries(
              Object.entries(source.overrides).map(([key, value]) => [key, { ...value }]),
            )
          : undefined,
    };
    map.set(sourceId, clone.id);
    page.nodes[clone.id] = clone;
    for (const childId of children) {
      const child = page.nodes[childId];
      if (child) child.parentId = clone.id;
    }
    return clone.id;
  };

  const cloneId = cloneTree(id);
  if (!cloneId) return null;
  const clone = page.nodes[cloneId];
  const parentId = node.parentId;
  const siblings = parentId ? page.nodes[parentId]?.children : page.rootIds;
  const at = siblings ? siblings.indexOf(id) + 1 : undefined;
  appendNode(page, clone, parentId, at);
  return cloneId;
}

export function reorderNode(page: Page, id: string, direction: "front" | "back" | "forward" | "backward"): void {
  const node = page.nodes[id];
  if (!node) return;
  const list = node.parentId ? page.nodes[node.parentId]?.children : page.rootIds;
  if (!list) return;
  const index = list.indexOf(id);
  if (index < 0) return;
  list.splice(index, 1);
  if (direction === "front") list.push(id);
  else if (direction === "back") list.unshift(id);
  else if (direction === "forward") list.splice(Math.min(list.length, index + 1), 0, id);
  else list.splice(Math.max(0, index - 1), 0, id);
}

export function groupNodes(page: Page, ids: string[]): string | null {
  const nodes = ids
    .map((id) => page.nodes[id])
    .filter((node): node is SceneNode => Boolean(node));
  if (nodes.length < 2) return null;
  const parentId = nodes[0].parentId;
  if (!nodes.every((node) => node.parentId === parentId)) return null;

  const siblings = parentId ? page.nodes[parentId]?.children : page.rootIds;
  if (!siblings) return null;
  const minIndex = Math.min(...nodes.map((node) => siblings.indexOf(node.id)));
  const minX = Math.min(...nodes.map((node) => node.x));
  const minY = Math.min(...nodes.map((node) => node.y));
  const maxX = Math.max(...nodes.map((node) => node.x + node.width));
  const maxY = Math.max(...nodes.map((node) => node.y + node.height));

  const group: SceneNode = {
    id: uid("group"),
    type: "group",
    name: "Grupo",
    parentId,
    children: [],
    x: minX,
    y: minY,
    width: Math.max(1, maxX - minX),
    height: Math.max(1, maxY - minY),
    rotation: 0,
    visible: true,
    locked: false,
    opacity: 1,
    blendMode: "normal",
    radius: [0, 0, 0, 0],
    fills: [],
    strokes: [],
    effects: [],
    clip: false,
    constraints: { horizontal: "left", vertical: "top" },
    layout: null,
    interactions: [],
  };

  page.nodes[group.id] = group;
  const parent = parentId ? page.nodes[parentId] : null;
  const targetList = parent ? parent.children : page.rootIds;
  const insertAt = Math.max(0, targetList.indexOf(nodes[0].id));
  targetList.splice(insertAt, 0, group.id);

  for (const node of nodes) {
    const currentIndex = targetList.indexOf(node.id);
    if (currentIndex >= 0) targetList.splice(currentIndex, 1);
    node.parentId = group.id;
    node.x -= minX;
    node.y -= minY;
    group.children.push(node.id);
  }
  void minIndex;
  return group.id;
}

export function ungroupNode(page: Page, id: string): string[] {
  const group = page.nodes[id];
  if (!group || group.children.length === 0) return [];
  const parentId = group.parentId;
  const siblings = parentId ? page.nodes[parentId]?.children : page.rootIds;
  if (!siblings) return [];
  const at = siblings.indexOf(id);
  const children = [...group.children];
  siblings.splice(at, 1);
  for (const [offset, childId] of children.entries()) {
    const child = page.nodes[childId];
    if (!child) continue;
    child.parentId = parentId;
    child.x += group.x;
    child.y += group.y;
    siblings.splice(at + offset, 0, childId);
  }
  delete page.nodes[id];
  return children;
}

export function pageBounds(page: Page, ids?: string[]): Rect | null {
  const roots = ids ?? page.rootIds;
  const rects: Rect[] = [];
  for (const id of roots) {
    const node = page.nodes[id];
    if (!node) continue;
    const corners = nodeWorldCorners(page.nodes, node);
    rects.push({
      x: Math.min(...corners.map((corner) => corner.x)),
      y: Math.min(...corners.map((corner) => corner.y)),
      width: Math.max(...corners.map((corner) => corner.x)) - Math.min(...corners.map((corner) => corner.x)),
      height: Math.max(...corners.map((corner) => corner.y)) - Math.min(...corners.map((corner) => corner.y)),
    });
  }
  return unionBounds(rects);
}

export function selectionBounds(page: Page, ids: string[]): Rect | null {
  const rects: Rect[] = [];
  for (const id of ids) {
    const node = page.nodes[id];
    if (!node) continue;
    const corners = nodeWorldCorners(page.nodes, node);
    rects.push({
      x: Math.min(...corners.map((corner) => corner.x)),
      y: Math.min(...corners.map((corner) => corner.y)),
      width: Math.max(...corners.map((corner) => corner.x)) - Math.min(...corners.map((corner) => corner.x)),
      height: Math.max(...corners.map((corner) => corner.y)) - Math.min(...corners.map((corner) => corner.y)),
    });
  }
  return unionBounds(rects);
}

export function nodePath(page: Page, id: string): SceneNode[] {
  const node = page.nodes[id];
  if (!node) return [];
  return [node, ...ancestorsOf(page, id)];
}

export function topLevelFrames(page: Page): SceneNode[] {
  return page.rootIds
    .map((id) => page.nodes[id])
    .filter((node): node is SceneNode => Boolean(node) && node.type === "frame");
}

export function replaceNodes(page: Page, nodes: SceneNode[]): void {
  for (const node of nodes) page.nodes[node.id] = node;
}

export function countNodes(page: Page): number {
  return Object.keys(page.nodes).length;
}

export function deepestNodeAt(page: Page, point: { x: number; y: number }): SceneNode | null {
  let found: SceneNode | null = null;
  const visit = (id: string): boolean => {
    const node = page.nodes[id];
    if (!node || !node.visible) return false;
    for (let index = node.children.length - 1; index >= 0; index -= 1) {
      if (visit(node.children[index])) return true;
    }
    const corners = nodeWorldCorners(page.nodes, node);
    const inside =
      point.x >= Math.min(...corners.map((corner) => corner.x)) &&
      point.x <= Math.max(...corners.map((corner) => corner.x)) &&
      point.y >= Math.min(...corners.map((corner) => corner.y)) &&
      point.y <= Math.max(...corners.map((corner) => corner.y));
    if (inside) {
      found = node;
      return true;
    }
    return false;
  };
  for (let index = page.rootIds.length - 1; index >= 0; index -= 1) {
    if (visit(page.rootIds[index])) break;
  }
  return found;
}
