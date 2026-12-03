import { createDocument, createStyles } from "./factories";
import type {
  AutoLayout,
  Effect,
  EligmaDocument,
  Page,
  Paint,
  SceneNode,
  Stroke,
  TextProps,
} from "./types";

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function num(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function str(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function bool(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function arr<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function tuple4(value: unknown, fallback: [number, number, number, number]): [number, number, number, number] {
  if (Array.isArray(value) && value.length === 4 && value.every((item) => typeof item === "number")) {
    return value as [number, number, number, number];
  }
  return fallback;
}

const NODE_TYPES = new Set<SceneNode["type"]>([
  "frame",
  "group",
  "rect",
  "ellipse",
  "line",
  "polygon",
  "text",
  "image",
  "path",
  "instance",
]);

export function normalizePaint(raw: unknown): Paint | null {
  if (!isRecord(raw)) return null;
  const type = raw.type === "linear" || raw.type === "radial" ? raw.type : "solid";
  const stops = arr<UnknownRecord>(raw.stops)
    .map((stop) => ({
      offset: Math.min(1, Math.max(0, num(stop.offset, 0))),
      color: str(stop.color, "#ffffff"),
    }))
    .slice(0, 8);
  return {
    id: str(raw.id, `paint_${Math.random().toString(36).slice(2, 9)}`),
    type,
    color: str(raw.color, "#3b82f6"),
    opacity: Math.min(1, Math.max(0, num(raw.opacity, 1))),
    visible: bool(raw.visible, true),
    angle: num(raw.angle, 90),
    stops,
  };
}

export function normalizeStroke(raw: unknown): Stroke | null {
  if (!isRecord(raw)) return null;
  const align = raw.align === "center" || raw.align === "outside" ? raw.align : "inside";
  return {
    id: str(raw.id, `stroke_${Math.random().toString(36).slice(2, 9)}`),
    color: str(raw.color, "#94a3b8"),
    width: Math.max(0, num(raw.width, 1)),
    align,
    dash: arr<number>(raw.dash).filter((item) => typeof item === "number"),
    opacity: Math.min(1, Math.max(0, num(raw.opacity, 1))),
    visible: bool(raw.visible, true),
  };
}

export function normalizeEffect(raw: unknown): Effect | null {
  if (!isRecord(raw)) return null;
  if (raw.kind === "blur") {
    return {
      id: str(raw.id, `effect_${Math.random().toString(36).slice(2, 9)}`),
      kind: "blur",
      radius: Math.max(0, num(raw.radius, 8)),
      visible: bool(raw.visible, true),
    };
  }
  return {
    id: str(raw.id, `effect_${Math.random().toString(36).slice(2, 9)}`),
    kind: "shadow",
    type: raw.type === "inner" ? "inner" : "drop",
    x: num(raw.x, 0),
    y: num(raw.y, 8),
    blur: Math.max(0, num(raw.blur, 24)),
    spread: num(raw.spread, 0),
    color: str(raw.color, "rgba(0,0,0,0.4)"),
    visible: bool(raw.visible, true),
  };
}

export function normalizeLayout(raw: unknown): AutoLayout | null {
  if (!isRecord(raw)) return null;
  const mode = raw.mode === "horizontal" || raw.mode === "vertical" ? raw.mode : "none";
  const primary = raw.primary === "center" || raw.primary === "end" || raw.primary === "space-between"
    ? raw.primary
    : "start";
  const counter = raw.counter === "center" || raw.counter === "end" || raw.counter === "stretch"
    ? raw.counter
    : "start";
  const width = raw.width === "hug" || raw.width === "fill" ? raw.width : "fixed";
  const height = raw.height === "hug" || raw.height === "fill" ? raw.height : "fixed";
  return {
    mode,
    gap: Math.max(0, num(raw.gap, 16)),
    padding: tuple4(raw.padding, [24, 24, 24, 24]),
    primary,
    counter,
    wrap: bool(raw.wrap, false),
    width,
    height,
  };
}

export function normalizeText(raw: unknown): TextProps | null {
  if (!isRecord(raw)) return null;
  return {
    content: str(raw.content, "Texto"),
    fontFamily: str(raw.fontFamily, "Inter"),
    fontSize: Math.max(1, num(raw.fontSize, 16)),
    fontWeight: Math.max(100, num(raw.fontWeight, 400)),
    lineHeight: Math.max(0.5, num(raw.lineHeight, 1.5)),
    letterSpacing: num(raw.letterSpacing, 0),
    align: raw.align === "center" || raw.align === "right" ? raw.align : "left",
    verticalAlign: raw.verticalAlign === "middle" || raw.verticalAlign === "bottom" ? raw.verticalAlign : "top",
    color: str(raw.color, "#f5f5f5"),
    autoHeight: bool(raw.autoHeight, true),
  };
}

export function normalizeNode(raw: unknown, parentId: string | null): SceneNode | null {
  if (!isRecord(raw)) return null;
  const id = str(raw.id, "");
  const type = str(raw.type, "") as SceneNode["type"];
  if (!id || !NODE_TYPES.has(type)) return null;
  const text = normalizeText(raw.text);
  const imageFit: "fill" | "cover" | "contain" =
    raw.image && isRecord(raw.image) && (raw.image.fit === "cover" || raw.image.fit === "contain")
      ? raw.image.fit
      : "fill";
  const image = isRecord(raw.image)
    ? {
        assetId: str(raw.image.assetId, ""),
        fit: imageFit,
        cornerRadius: Math.max(0, num(raw.image.cornerRadius, 0)),
      }
    : undefined;
  const path = isRecord(raw.path)
    ? {
        points: arr<UnknownRecord>(raw.path.points).map((point) => ({
          x: num(point.x, 0),
          y: num(point.y, 0),
        })),
        closed: bool(raw.path.closed, false),
      }
    : undefined;
  const overrides: SceneNode["overrides"] = {};
  if (isRecord(raw.overrides)) {
    for (const [key, value] of Object.entries(raw.overrides)) {
      if (!isRecord(value)) continue;
      overrides[key] = {
        text: typeof value.text === "string" ? value.text : undefined,
        fills: arr<unknown>(value.fills).map(normalizePaint).filter(Boolean) as Paint[],
        visible: typeof value.visible === "boolean" ? value.visible : undefined,
        opacity: typeof value.opacity === "number" ? value.opacity : undefined,
        width: typeof value.width === "number" ? value.width : undefined,
        height: typeof value.height === "number" ? value.height : undefined,
      };
    }
  }
  return {
    id,
    type,
    name: str(raw.name, type),
    parentId,
    children: arr<string>(raw.children).filter((childId) => typeof childId === "string"),
    x: num(raw.x, 0),
    y: num(raw.y, 0),
    width: Math.max(1, num(raw.width, 100)),
    height: Math.max(1, num(raw.height, 100)),
    rotation: num(raw.rotation, 0),
    visible: bool(raw.visible, true),
    locked: bool(raw.locked, false),
    opacity: Math.min(1, Math.max(0, num(raw.opacity, 1))),
    blendMode: str(raw.blendMode, "normal") as SceneNode["blendMode"],
    radius: tuple4(raw.radius, [0, 0, 0, 0]),
    fills: arr<unknown>(raw.fills).map(normalizePaint).filter(Boolean) as Paint[],
    strokes: arr<unknown>(raw.strokes).map(normalizeStroke).filter(Boolean) as Stroke[],
    effects: arr<unknown>(raw.effects).map(normalizeEffect).filter(Boolean) as Effect[],
    clip: bool(raw.clip, type === "frame"),
    constraints: isRecord(raw.constraints)
      ? {
          horizontal: str(raw.constraints.horizontal, "left") as SceneNode["constraints"]["horizontal"],
          vertical: str(raw.constraints.vertical, "top") as SceneNode["constraints"]["vertical"],
        }
      : { horizontal: "left", vertical: "top" },
    layout: normalizeLayout(raw.layout),
    text: text ?? undefined,
    image,
    path,
    isComponent: bool(raw.isComponent, false),
    componentId: typeof raw.componentId === "string" ? raw.componentId : undefined,
    componentName: typeof raw.componentName === "string" ? raw.componentName : undefined,
    overrides: Object.keys(overrides).length > 0 ? overrides : undefined,
    interactions: arr<UnknownRecord>(raw.interactions).map((interaction) => ({
      id: str(interaction.id, `interaction_${Math.random().toString(36).slice(2, 9)}`),
      trigger: interaction.trigger === "hover" ? "hover" : "click",
      action: interaction.action === "back" ? "back" : "navigate",
      targetId: str(interaction.targetId, ""),
      transition: interaction.transition === "fade" || interaction.transition === "slide" ? interaction.transition : "instant",
    })),
    flowStart: bool(raw.flowStart, false),
  };
}

export function normalizePage(raw: unknown): Page | null {
  if (!isRecord(raw)) return null;
  const id = str(raw.id, "");
  if (!id) return null;
  const page: Page = {
    id,
    name: str(raw.name, "Página"),
    background: str(raw.background, "#1a1a1a"),
    rootIds: [],
    nodes: {},
  };
  if (isRecord(raw.nodes)) {
    for (const [nodeId, value] of Object.entries(raw.nodes)) {
      const rawNode: UnknownRecord | null = isRecord(value) ? { ...value, id: str(value.id, nodeId) } : null;
      const parentId =
        rawNode && typeof rawNode.parentId === "string" ? rawNode.parentId : null;
      const node = normalizeNode(rawNode, parentId);
      if (node) page.nodes[node.id] = node;
    }
  }
  for (const node of Object.values(page.nodes)) {
    node.children = node.children.filter((childId) => Boolean(page.nodes[childId]));
    for (const childId of node.children) {
      page.nodes[childId].parentId = node.id;
    }
    if (node.parentId && !page.nodes[node.parentId]) node.parentId = null;
  }
  const explicitRoots = arr<string>(raw.rootIds).filter((nodeId) => Boolean(page.nodes[nodeId]));
  const derived = Object.values(page.nodes)
    .filter((node) => !node.parentId)
    .map((node) => node.id);
  page.rootIds = explicitRoots.length > 0 ? explicitRoots : derived;
  for (const rootId of page.rootIds) {
    if (page.nodes[rootId]) page.nodes[rootId].parentId = null;
  }
  return page;
}

export function normalizeDocument(raw: unknown): EligmaDocument {
  if (!isRecord(raw)) throw new Error("Documento inválido");
  const fallback = createDocument(str(raw.name, "Projeto sem título"));
  const pages = arr<unknown>(raw.pages)
    .map(normalizePage)
    .filter((page): page is Page => Boolean(page));
  if (pages.length === 0) pages.push(fallback.pages[0]);
  const activePageId = pages.some((page) => page.id === raw.activePageId)
    ? str(raw.activePageId, pages[0].id)
    : pages[0].id;
  const styles = isRecord(raw.styles) ? raw.styles : {};
  const defaultStyles = createStyles();
  return {
    schemaVersion: 1,
    id: str(raw.id, fallback.id),
    name: str(raw.name, fallback.name),
    mode: raw.mode === "game" || raw.mode === "free" ? raw.mode : "web",
    activePageId,
    pages,
    components: isRecord(raw.components)
      ? (raw.components as unknown as EligmaDocument["components"])
      : {},
    styles: {
      colors: Array.isArray(styles.colors) ? styles.colors : defaultStyles.colors,
      textStyles: Array.isArray(styles.textStyles) ? styles.textStyles : defaultStyles.textStyles,
      effectStyles: Array.isArray(styles.effectStyles) ? styles.effectStyles : defaultStyles.effectStyles,
    } as EligmaDocument["styles"],
    assets: isRecord(raw.assets) ? (raw.assets as EligmaDocument["assets"]) : {},
    createdAt: num(raw.createdAt, Date.now()),
    updatedAt: num(raw.updatedAt, Date.now()),
  };
}

export function parseDocument(raw: string | unknown): EligmaDocument {
  const value = typeof raw === "string" ? JSON.parse(raw) : raw;
  return normalizeDocument(value);
}

export function serializeDocument(doc: EligmaDocument): string {
  return JSON.stringify(doc, null, 2);
}

export function documentStats(doc: EligmaDocument): { pages: number; nodes: number; components: number; assets: number } {
  return {
    pages: doc.pages.length,
    nodes: doc.pages.reduce((total, page) => total + Object.keys(page.nodes).length, 0),
    components: Object.keys(doc.components).length,
    assets: Object.keys(doc.assets).length,
  };
}
