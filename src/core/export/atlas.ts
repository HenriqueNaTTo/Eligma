import type { EligmaDocument, SceneNode } from "@/core/domain/types";
import { worldBounds, type Rect } from "@/core/domain/geometry";

export interface AtlasSlice {
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  nineSlice: { left: number; top: number; right: number; bottom: number };
  pivot: { x: number; y: number };
  type: string;
}

export interface AtlasJson {
  generator: string;
  version: number;
  frame: { name: string; width: number; height: number };
  sprites: AtlasSlice[];
  images: { name: string; file: string }[];
}

function findFrame(doc: EligmaDocument, frameId: string): SceneNode | null {
  for (const page of doc.pages) {
    const frame = page.nodes[frameId];
    if (frame) return frame;
  }
  return null;
}

function collect(
  nodes: Record<string, SceneNode>,
  id: string,
  frameId: string,
  frameBounds: Rect,
  out: AtlasSlice[],
): void {
  const node = nodes[id];
  if (!node || !node.visible) return;
  if (node.id !== frameId && (node.type === "rect" || node.type === "image" || node.type === "ellipse" || node.type === "text")) {
    const bounds = worldBounds(nodes, node);
    const width = Math.max(1, Math.round(bounds.width));
    const height = Math.max(1, Math.round(bounds.height));
    const hasRadius = node.radius.some((value) => value > 0);
    out.push({
      name: node.name,
      x: Math.round(bounds.x - frameBounds.x),
      y: Math.round(bounds.y - frameBounds.y),
      width,
      height,
      nineSlice: {
        left: hasRadius ? Math.min(width / 2, node.radius[3]) : 0,
        top: hasRadius ? Math.min(height / 2, node.radius[0]) : 0,
        right: hasRadius ? Math.min(width / 2, node.radius[1]) : 0,
        bottom: hasRadius ? Math.min(height / 2, node.radius[2]) : 0,
      },
      pivot: { x: 0.5, y: 0.5 },
      type: node.type,
    });
  }
  for (const childId of node.children) collect(nodes, childId, frameId, frameBounds, out);
}

export function frameToAtlas(doc: EligmaDocument, frameId: string): AtlasJson {
  const frame = findFrame(doc, frameId);
  if (!frame) throw new Error("Frame não encontrado");
  const page = doc.pages.find((item) => item.nodes[frameId]);
  if (!page) throw new Error("Página não encontrada");
  const sprites: AtlasSlice[] = [];
  collect(page.nodes, frameId, frameId, worldBounds(page.nodes, frame), sprites);
  return {
    generator: "Eligma",
    version: 1,
    frame: { name: frame.name, width: frame.width, height: frame.height },
    sprites,
    images: Object.values(doc.assets).map((asset) => ({ name: asset.name, file: asset.name })),
  };
}

export function frameToAtlasJson(doc: EligmaDocument, frameId: string): string {
  return JSON.stringify(frameToAtlas(doc, frameId), null, 2);
}
