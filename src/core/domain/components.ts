import { uid } from "@/lib/utils";
import type { ComponentEntry, EligmaDocument, Page, SceneNode } from "./types";

export interface ResolvedInstance {
  nodes: Record<string, SceneNode>;
  rootId: string;
  width: number;
  height: number;
  sourceWidth: number;
  sourceHeight: number;
}

export function findPageOfNode(doc: EligmaDocument, nodeId: string): Page | null {
  for (const page of doc.pages) {
    if (page.nodes[nodeId]) return page;
  }
  return null;
}

export function registerComponent(doc: EligmaDocument, nodeId: string): string | null {
  const page = findPageOfNode(doc, nodeId);
  const node = page?.nodes[nodeId];
  if (!page || !node || node.type !== "frame") return null;
  if (node.componentId && doc.components[node.componentId]) {
    doc.components[node.componentId] = {
      ...doc.components[node.componentId],
      name: node.name,
      nodeId,
      pageId: page.id,
    };
    return node.componentId;
  }
  const componentId = uid("component");
  node.isComponent = true;
  node.componentId = componentId;
  node.componentName = node.name;
  doc.components[componentId] = {
    id: componentId,
    name: node.name,
    nodeId,
    pageId: page.id,
  };
  return componentId;
}

export function unregisterComponent(doc: EligmaDocument, componentId: string): void {
  const entry = doc.components[componentId];
  if (!entry) return;
  const page = doc.pages.find((item) => item.id === entry.pageId);
  const node = page?.nodes[entry.nodeId];
  if (node) {
    node.isComponent = false;
    delete node.componentId;
    delete node.componentName;
  }
  delete doc.components[componentId];
}

export function listComponents(doc: EligmaDocument): ComponentEntry[] {
  return Object.values(doc.components);
}

export function componentInstanceCount(doc: EligmaDocument, componentId: string): number {
  let count = 0;
  for (const page of doc.pages) {
    for (const node of Object.values(page.nodes)) {
      if (node.type === "instance" && node.componentId === componentId) count += 1;
    }
  }
  return count;
}

export function createInstanceNode(
  doc: EligmaDocument,
  componentId: string,
  x: number,
  y: number,
): SceneNode | null {
  const entry = doc.components[componentId];
  if (!entry) return null;
  const page = doc.pages.find((item) => item.id === entry.pageId);
  const source = page?.nodes[entry.nodeId];
  if (!source) return null;
  return {
    id: uid("instance"),
    type: "instance",
    name: entry.name,
    parentId: null,
    children: [],
    x,
    y,
    width: source.width,
    height: source.height,
    rotation: 0,
    visible: true,
    locked: false,
    opacity: 1,
    blendMode: "normal",
    radius: [0, 0, 0, 0],
    fills: [],
    strokes: [],
    effects: [],
    clip: true,
    constraints: { horizontal: "left", vertical: "top" },
    layout: null,
    componentId,
    overrides: {},
    interactions: [],
  };
}

function cloneNodeForInstance(source: SceneNode, id: string, parentId: string | null): SceneNode {
  return {
    ...source,
    id,
    parentId,
    children: [],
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
    overrides: undefined,
    isComponent: false,
    componentId: undefined,
    componentName: undefined,
  };
}

/**
 * Resolve uma instância em uma árvore própria (ids prefixados). O componente
 * original nunca é mutado; os overrides por id de origem são aplicados no clone.
 */
export function resolveInstanceTree(
  doc: EligmaDocument,
  instance: SceneNode,
): ResolvedInstance | null {
  if (instance.type !== "instance" || !instance.componentId) return null;
  const entry = doc.components[instance.componentId];
  if (!entry) return null;
  const page = doc.pages.find((item) => item.id === entry.pageId);
  const source = page?.nodes[entry.nodeId];
  if (!page || !source) return null;

  const nodes: Record<string, SceneNode> = {};
  const cloneSubtree = (sourceId: string, parentId: string | null): string | null => {
    const current = page.nodes[sourceId];
    if (!current) return null;
    const cloneId = `${instance.id}::${current.id}`;
    const clone = cloneNodeForInstance(current, cloneId, parentId);
    const override = instance.overrides?.[current.id];
    if (override) {
      if (override.text !== undefined && clone.text) clone.text.content = override.text;
      if (override.fills !== undefined) clone.fills = override.fills.map((paint) => ({ ...paint }));
      if (override.visible !== undefined) clone.visible = override.visible;
      if (override.opacity !== undefined) clone.opacity = override.opacity;
      if (override.width !== undefined) clone.width = override.width;
      if (override.height !== undefined) clone.height = override.height;
    }
    nodes[cloneId] = clone;
    for (const childId of current.children) {
      const childCloneId = cloneSubtree(childId, cloneId);
      if (childCloneId) clone.children.push(childCloneId);
    }
    return cloneId;
  };

  const rootId = cloneSubtree(source.id, null);
  if (!rootId) return null;
  const root = nodes[rootId];
  root.x = 0;
  root.y = 0;
  root.rotation = 0;
  root.width = source.width;
  root.height = source.height;
  root.visible = true;
  root.opacity = 1;
  root.clip = true;

  return {
    nodes,
    rootId,
    width: instance.width,
    height: instance.height,
    sourceWidth: Math.max(1, source.width),
    sourceHeight: Math.max(1, source.height),
  };
}

export function setInstanceOverride(
  doc: EligmaDocument,
  instanceId: string,
  targetNodeId: string,
  patch: {
    text?: string;
    fills?: SceneNode["fills"];
    visible?: boolean;
    opacity?: number;
    width?: number;
    height?: number;
  },
): void {
  for (const page of doc.pages) {
    const instance = page.nodes[instanceId];
    if (instance?.type !== "instance") continue;
    instance.overrides = instance.overrides ?? {};
    instance.overrides[targetNodeId] = { ...instance.overrides[targetNodeId], ...patch };
    return;
  }
}

export function resetInstanceOverrides(doc: EligmaDocument, instanceId: string): void {
  for (const page of doc.pages) {
    const instance = page.nodes[instanceId];
    if (instance?.type !== "instance") continue;
    instance.overrides = {};
    return;
  }
}
