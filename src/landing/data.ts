import type { LucideIcon } from "lucide-react";
import {
  Component,
  Compass,
  Download,
  FileText,
  Frame,
  Gamepad2,
  Keyboard,
  Laptop,
  Layers,
  LayoutTemplate,
  Monitor,
  MonitorSmartphone,
  MousePointerClick,
  Palette,
  Smartphone,
  Terminal,
  WifiOff,
} from "lucide-react";

export const REPO_URL = "https://github.com/HenriqueNaTTo/Eligma";
export const RELEASES_URL = `${REPO_URL}/releases/latest`;
export const RELEASES_PAGE_URL = `${REPO_URL}/releases`;
export const ISSUES_URL = `${REPO_URL}/issues`;
export const ISSUES_NEW_URL = `${REPO_URL}/issues/new`;
export const LICENSE_URL = `${REPO_URL}/blob/main/LICENSE`;
export const APP_VERSION = "0.1.0";

export type FeatureId =
  | "frames"
  | "autolayout"
  | "components"
  | "tokens"
  | "game"
  | "export"
  | "prototype"
  | "offline"
  | "templates";

export interface FeatureMeta {
  id: FeatureId;
  icon: LucideIcon;
  accent: string;
}

export const FEATURES: FeatureMeta[] = [
  { id: "frames", icon: Frame, accent: "#3b82f6" },
  { id: "autolayout", icon: Layers, accent: "#22c55e" },
  { id: "components", icon: Component, accent: "#a855f7" },
  { id: "tokens", icon: Palette, accent: "#f59e0b" },
  { id: "game", icon: Gamepad2, accent: "#38bdf8" },
  { id: "export", icon: Download, accent: "#f472b6" },
  { id: "prototype", icon: MousePointerClick, accent: "#fb923c" },
  { id: "offline", icon: WifiOff, accent: "#94a3b8" },
  { id: "templates", icon: LayoutTemplate, accent: "#818cf8" },
];

export type TemplateId = "game-hud" | "game-menu" | "web-landing" | "dashboard" | "mobile-app";

export interface TemplateMeta {
  id: TemplateId;
  mode: "game" | "web";
  accent: string;
  icon: LucideIcon;
  size: string;
}

export const TEMPLATES: TemplateMeta[] = [
  { id: "game-hud", mode: "game", accent: "#38bdf8", icon: Gamepad2, size: "1920 × 1080" },
  { id: "game-menu", mode: "game", accent: "#a855f7", icon: Gamepad2, size: "1920 × 1080" },
  { id: "web-landing", mode: "web", accent: "#3b82f6", icon: MonitorSmartphone, size: "1440 × 900" },
  { id: "dashboard", mode: "web", accent: "#22c55e", icon: Layers, size: "1440 × 900" },
  { id: "mobile-app", mode: "web", accent: "#f59e0b", icon: Smartphone, size: "390 × 844" },
];

export type PlatformId = "windows" | "linux" | "macos";

export interface PlatformMeta {
  id: PlatformId;
  formats: string[];
  icon: LucideIcon;
}

export const PLATFORMS: PlatformMeta[] = [
  { id: "windows", formats: [".exe", ".msi"], icon: Monitor },
  { id: "linux", formats: [".AppImage", ".deb"], icon: Terminal },
  { id: "macos", formats: [".dmg"], icon: Laptop },
];

export const STATS: { value: string; suffix?: string }[] = [
  { value: "6", suffix: "formatos" },
  { value: "4", suffix: "idiomas" },
  { value: "0", suffix: "contas" },
  { value: "100", suffix: "% offline" },
];

export interface DocMeta {
  icon: LucideIcon;
  accent: string;
  file: string;
}

/** Ícone, cor e caminho de arquivo exibidos nos cards da documentação. */
export const DOC_META: Record<string, DocMeta> = {
  "primeiros-passos": { icon: Compass, accent: "#3b82f6", file: "docs/GETTING-STARTED.md" },
  "frames-auto-layout": { icon: Layers, accent: "#22c55e", file: "docs/FRAMES-AND-AUTOLAYOUT.md" },
  "componentes-tokens": { icon: Component, accent: "#a855f7", file: "docs/COMPONENTS-AND-TOKENS.md" },
  exportacao: { icon: Download, accent: "#f472b6", file: "docs/EXPORT.md" },
  atalhos: { icon: Keyboard, accent: "#f59e0b", file: "docs/SHORTCUTS.md" },
};

export function docMeta(id: string): DocMeta {
  return DOC_META[id] ?? { icon: FileText, accent: "#94a3b8", file: `docs/${id.toUpperCase()}.md` };
}
