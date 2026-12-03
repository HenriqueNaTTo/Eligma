// Modelo de cena do Eligma. Coordenadas dos filhos são relativas ao pai; os
// frames raiz vivem no espaço do documento (px CSS).

export type NodeType =
  | "frame"
  | "group"
  | "rect"
  | "ellipse"
  | "line"
  | "polygon"
  | "text"
  | "image"
  | "path"
  | "instance";

export type ToolId =
  | "select"
  | "frame"
  | "rect"
  | "ellipse"
  | "line"
  | "polygon"
  | "text"
  | "image"
  | "path"
  | "hand"
  | "zoom";

export type ProjectMode = "web" | "game" | "free";

export type PaintType = "solid" | "linear" | "radial";

export interface GradientStop {
  offset: number;
  color: string;
}

export interface Paint {
  id: string;
  type: PaintType;
  color: string;
  opacity: number;
  visible: boolean;
  angle: number;
  stops: GradientStop[];
}

export interface Stroke {
  id: string;
  color: string;
  width: number;
  align: "inside" | "center" | "outside";
  dash: number[];
  opacity: number;
  visible: boolean;
}

export type ShadowType = "drop" | "inner";

export interface ShadowEffect {
  id: string;
  kind: "shadow";
  type: ShadowType;
  x: number;
  y: number;
  blur: number;
  spread: number;
  color: string;
  visible: boolean;
}

export interface BlurEffect {
  id: string;
  kind: "blur";
  radius: number;
  visible: boolean;
}

export type Effect = ShadowEffect | BlurEffect;

export type BlendMode =
  | "normal"
  | "multiply"
  | "screen"
  | "overlay"
  | "darken"
  | "lighten"
  | "color-dodge"
  | "color-burn"
  | "hard-light"
  | "soft-light"
  | "difference"
  | "exclusion"
  | "hue"
  | "saturation"
  | "color"
  | "luminosity";

export type SizingMode = "fixed" | "hug" | "fill";

export type LayoutMode = "none" | "horizontal" | "vertical";

export interface AutoLayout {
  mode: LayoutMode;
  gap: number;
  padding: [number, number, number, number];
  primary: "start" | "center" | "end" | "space-between";
  counter: "start" | "center" | "end" | "stretch";
  wrap: boolean;
  width: SizingMode;
  height: SizingMode;
}

export interface TextProps {
  content: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  lineHeight: number;
  letterSpacing: number;
  align: "left" | "center" | "right";
  verticalAlign: "top" | "middle" | "bottom";
  color: string;
  autoHeight: boolean;
}

export type ImageFit = "fill" | "cover" | "contain";

export interface ImageProps {
  assetId: string;
  fit: ImageFit;
  cornerRadius: number;
}

export interface PathPoint {
  x: number;
  y: number;
}

export interface PathProps {
  points: PathPoint[];
  closed: boolean;
}

export interface Constraints {
  horizontal: "left" | "right" | "center" | "scale" | "left-right";
  vertical: "top" | "bottom" | "center" | "scale" | "top-bottom";
}

export interface Interaction {
  id: string;
  trigger: "click" | "hover";
  action: "navigate" | "back";
  targetId: string;
  transition: "instant" | "fade" | "slide";
}

export interface NodeOverride {
  text?: string;
  fills?: Paint[];
  visible?: boolean;
  opacity?: number;
  width?: number;
  height?: number;
}

export interface SceneNode {
  id: string;
  type: NodeType;
  name: string;
  parentId: string | null;
  children: string[];
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  visible: boolean;
  locked: boolean;
  opacity: number;
  blendMode: BlendMode;
  radius: [number, number, number, number];
  fills: Paint[];
  strokes: Stroke[];
  effects: Effect[];
  clip: boolean;
  constraints: Constraints;
  layout: AutoLayout | null;
  text?: TextProps;
  image?: ImageProps;
  path?: PathProps;
  isComponent?: boolean;
  componentId?: string;
  componentName?: string;
  overrides?: Record<string, NodeOverride>;
  interactions: Interaction[];
  /** Frame que inicia o fluxo de protótipo. */
  flowStart?: boolean;
}

export interface Page {
  id: string;
  name: string;
  background: string;
  rootIds: string[];
  nodes: Record<string, SceneNode>;
}

export interface ColorToken {
  id: string;
  name: string;
  color: string;
}

export interface TextStyleToken {
  id: string;
  name: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  lineHeight: number;
  letterSpacing: number;
}

export interface EffectToken {
  id: string;
  name: string;
  effects: Effect[];
}

export interface DocumentStyles {
  colors: ColorToken[];
  textStyles: TextStyleToken[];
  effectStyles: EffectToken[];
}

export interface Asset {
  id: string;
  name: string;
  mime: string;
  width: number;
  height: number;
  size: number;
  dataUrl: string;
}

export interface ComponentEntry {
  id: string;
  name: string;
  nodeId: string;
  pageId: string;
}

export interface EligmaDocument {
  schemaVersion: 1;
  id: string;
  name: string;
  mode: ProjectMode;
  activePageId: string;
  pages: Page[];
  components: Record<string, ComponentEntry>;
  styles: DocumentStyles;
  assets: Record<string, Asset>;
  createdAt: number;
  updatedAt: number;
}

export interface FramePreset {
  id: string;
  label: string;
  width: number;
  height: number;
  mode: ProjectMode;
  category: "web" | "game" | "mobile" | "social";
  description: string;
  safeArea?: { top: number; right: number; bottom: number; left: number };
}

export interface Viewport {
  x: number;
  y: number;
  zoom: number;
}

export type SaveState = "idle" | "saving" | "saved" | "error";

export interface EditorSettings {
  theme: "light" | "dark" | "system";
  accent: "blue" | "emerald" | "rose" | "amber" | "slate";
  grid: boolean;
  gridSize: number;
  snap: boolean;
  rulers: boolean;
  minimap: boolean;
  safeArea: boolean;
  leftPanelWidth: number;
  inspectorOpen: boolean;
  animations: boolean;
  autosave: boolean;
}
