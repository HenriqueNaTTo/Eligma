import { uid } from "@/lib/utils";
import type {
  Asset,
  AutoLayout,
  ColorToken,
  DocumentStyles,
  Effect,
  EligmaDocument,
  GradientStop,
  Page,
  Paint,
  SceneNode,
  ShadowEffect,
  Stroke,
  TextProps,
} from "./types";

export const DEFAULT_LAYOUT: AutoLayout = {
  mode: "none",
  gap: 16,
  padding: [24, 24, 24, 24],
  primary: "start",
  counter: "start",
  wrap: false,
  width: "fixed",
  height: "fixed",
};

export const DEFAULT_TEXT: TextProps = {
  content: "Texto",
  fontFamily: "Inter",
  fontSize: 16,
  fontWeight: 400,
  lineHeight: 1.5,
  letterSpacing: 0,
  align: "left",
  verticalAlign: "top",
  color: "#f5f5f5",
  autoHeight: true,
};

export function solidPaint(color = "#3b82f6", opacity = 1): Paint {
  return {
    id: uid("paint"),
    type: "solid",
    color,
    opacity,
    visible: true,
    angle: 90,
    stops: [],
  };
}

export function gradientPaint(
  stops: GradientStop[] = [
    { offset: 0, color: "#2563eb" },
    { offset: 1, color: "#7c3aed" },
  ],
  angle = 90,
): Paint {
  return {
    id: uid("paint"),
    type: "linear",
    color: stops[0]?.color ?? "#2563eb",
    opacity: 1,
    visible: true,
    angle,
    stops,
  };
}

export function lineStroke(color = "#94a3b8", width = 1): Stroke {
  return {
    id: uid("stroke"),
    color,
    width,
    align: "inside",
    dash: [],
    opacity: 1,
    visible: true,
  };
}

export function dropShadow(
  x = 0,
  y = 8,
  blur = 24,
  spread = -12,
  color = "rgba(0,0,0,0.45)",
): ShadowEffect {
  return {
    id: uid("effect"),
    kind: "shadow",
    type: "drop",
    x,
    y,
    blur,
    spread,
    color,
    visible: true,
  };
}

export function baseNode(overrides: Partial<SceneNode> & Pick<SceneNode, "type" | "name">): SceneNode {
  return {
    id: uid(overrides.type),
    parentId: null,
    children: [],
    x: 0,
    y: 0,
    width: 240,
    height: 160,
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
    ...overrides,
  };
}

export function createFrame(
  x: number,
  y: number,
  width: number,
  height: number,
  overrides: Partial<SceneNode> = {},
): SceneNode {
  return baseNode({
    type: "frame",
    name: "Frame",
    x,
    y,
    width,
    height,
    fills: [solidPaint("#ffffff")],
    clip: true,
    ...overrides,
    layout: overrides.layout === undefined ? null : overrides.layout,
  });
}

export function createRect(
  x: number,
  y: number,
  width: number,
  height: number,
  overrides: Partial<SceneNode> = {},
): SceneNode {
  return baseNode({
    type: "rect",
    name: "Retângulo",
    x,
    y,
    width,
    height,
    fills: [solidPaint("#3b82f6")],
    ...overrides,
  });
}

export function createEllipse(
  x: number,
  y: number,
  width: number,
  height: number,
  overrides: Partial<SceneNode> = {},
): SceneNode {
  return baseNode({
    type: "ellipse",
    name: "Elipse",
    x,
    y,
    width,
    height,
    fills: [solidPaint("#22c55e")],
    ...overrides,
  });
}

export function createLine(
  x: number,
  y: number,
  width: number,
  height: number,
  overrides: Partial<SceneNode> = {},
): SceneNode {
  return baseNode({
    type: "line",
    name: "Linha",
    x,
    y,
    width,
    height,
    fills: [],
    strokes: [lineStroke("#94a3b8", 2)],
    ...overrides,
  });
}

export function createPolygon(
  x: number,
  y: number,
  width: number,
  height: number,
  overrides: Partial<SceneNode> = {},
): SceneNode {
  return baseNode({
    type: "polygon",
    name: "Polígono",
    x,
    y,
    width,
    height,
    fills: [solidPaint("#f59e0b")],
    path: { points: [], closed: true },
    ...overrides,
  });
}

export function createPath(
  x: number,
  y: number,
  width: number,
  height: number,
  overrides: Partial<SceneNode> = {},
): SceneNode {
  return baseNode({
    type: "path",
    name: "Caminho",
    x,
    y,
    width,
    height,
    fills: [],
    strokes: [lineStroke("#f5f5f5", 2)],
    path: {
      points: [
        { x: 0, y: height },
        { x: width * 0.3, y: height * 0.35 },
        { x: width * 0.62, y: height * 0.7 },
        { x: width, y: 0 },
      ],
      closed: false,
    },
    ...overrides,
  });
}

export function createText(
  x: number,
  y: number,
  width: number,
  height: number,
  content = "Texto",
  overrides: Partial<SceneNode> = {},
): SceneNode {
  return baseNode({
    type: "text",
    name: content.slice(0, 40) || "Texto",
    x,
    y,
    width,
    height,
    fills: [],
    text: { ...DEFAULT_TEXT, content },
    ...overrides,
  });
}

export function createImage(
  x: number,
  y: number,
  width: number,
  height: number,
  assetId: string,
  overrides: Partial<SceneNode> = {},
): SceneNode {
  return baseNode({
    type: "image",
    name: "Imagem",
    x,
    y,
    width,
    height,
    fills: [],
    image: { assetId, fit: "cover", cornerRadius: 0 },
    ...overrides,
  });
}

export function createGroup(
  children: SceneNode[],
  overrides: Partial<SceneNode> = {},
): SceneNode {
  const minX = Math.min(...children.map((child) => child.x), 0);
  const minY = Math.min(...children.map((child) => child.y), 0);
  const maxX = Math.max(...children.map((child) => child.x + child.width), 1);
  const maxY = Math.max(...children.map((child) => child.y + child.height), 1);
  return baseNode({
    type: "group",
    name: "Grupo",
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
    ...overrides,
  });
}

export function createPage(name = "Página 1", background = "#1a1a1a"): Page {
  return {
    id: uid("page"),
    name,
    background,
    rootIds: [],
    nodes: {},
  };
}

export function createStyles(): DocumentStyles {
  const colors: ColorToken[] = [
    { id: uid("color"), name: "Fundo", color: "#0f1115" },
    { id: uid("color"), name: "Superfície", color: "#171a21" },
    { id: uid("color"), name: "Borda", color: "#2a2f3a" },
    { id: uid("color"), name: "Texto", color: "#f5f7fa" },
    { id: uid("color"), name: "Texto suave", color: "#98a2b3" },
    { id: uid("color"), name: "Primária", color: "#3b82f6" },
    { id: uid("color"), name: "Sucesso", color: "#22c55e" },
    { id: uid("color"), name: "Alerta", color: "#f59e0b" },
    { id: uid("color"), name: "Perigo", color: "#ef4444" },
    { id: uid("color"), name: "Destaque", color: "#a855f7" },
  ];
  return {
    colors,
    textStyles: [
      {
        id: uid("textstyle"),
        name: "Título",
        fontFamily: "Inter",
        fontSize: 32,
        fontWeight: 700,
        lineHeight: 1.15,
        letterSpacing: -0.02,
      },
      {
        id: uid("textstyle"),
        name: "Subtítulo",
        fontFamily: "Inter",
        fontSize: 20,
        fontWeight: 600,
        lineHeight: 1.3,
        letterSpacing: 0,
      },
      {
        id: uid("textstyle"),
        name: "Corpo",
        fontFamily: "Inter",
        fontSize: 15,
        fontWeight: 400,
        lineHeight: 1.55,
        letterSpacing: 0,
      },
      {
        id: uid("textstyle"),
        name: "Legenda",
        fontFamily: "Inter",
        fontSize: 12,
        fontWeight: 500,
        lineHeight: 1.4,
        letterSpacing: 0.02,
      },
    ],
    effectStyles: [
      {
        id: uid("effectstyle"),
        name: "Cartão",
        effects: [dropShadow(0, 12, 32, -16, "rgba(0,0,0,0.5)")],
      },
      {
        id: uid("effectstyle"),
        name: "Flutuante",
        effects: [dropShadow(0, 18, 48, -20, "rgba(0,0,0,0.55)")],
      },
    ],
  };
}

export function createDocument(name = "Projeto sem título"): EligmaDocument {
  const page = createPage();
  return {
    schemaVersion: 1,
    id: uid("doc"),
    name,
    mode: "web",
    activePageId: page.id,
    pages: [page],
    components: {},
    styles: createStyles(),
    assets: {},
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

export function createAsset(input: {
  name: string;
  mime: string;
  width: number;
  height: number;
  size: number;
  dataUrl: string;
}): Asset {
  return { id: uid("asset"), ...input };
}

export function clonePaint(paint: Paint): Paint {
  return { ...paint, id: uid("paint"), stops: paint.stops.map((stop) => ({ ...stop })) };
}

export function cloneEffect(effect: Effect): Effect {
  return { ...effect, id: uid("effect") } as Effect;
}

export function cloneNodeDeep(node: SceneNode): SceneNode {
  return {
    ...node,
    id: uid(node.type),
    children: [],
    radius: [...node.radius] as [number, number, number, number],
    fills: node.fills.map(clonePaint),
    strokes: node.strokes.map((stroke) => ({ ...stroke, id: uid("stroke"), dash: [...stroke.dash] })),
    effects: node.effects.map(cloneEffect),
    layout: node.layout ? { ...node.layout, padding: [...node.layout.padding] as [number, number, number, number] } : null,
    text: node.text ? { ...node.text } : undefined,
    image: node.image ? { ...node.image } : undefined,
    path: node.path
      ? { points: node.path.points.map((point) => ({ ...point })), closed: node.path.closed }
      : undefined,
    interactions: node.interactions.map((interaction) => ({ ...interaction, id: uid("interaction") })),
    overrides: undefined,
  };
}
