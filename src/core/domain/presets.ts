import type { FramePreset } from "./types";

export const FRAME_PRESETS: FramePreset[] = [
  {
    id: "web-desktop",
    label: "Desktop",
    width: 1440,
    height: 900,
    mode: "web",
    category: "web",
    description: "Página web em 1440 × 900.",
  },
  {
    id: "web-wide",
    label: "Widescreen",
    width: 1920,
    height: 1080,
    mode: "web",
    category: "web",
    description: "Landing page em 1920 × 1080.",
  },
  {
    id: "web-tablet",
    label: "Tablet",
    width: 768,
    height: 1024,
    mode: "web",
    category: "web",
    description: "Layout intermediário para tablet.",
  },
  {
    id: "web-mobile",
    label: "Mobile",
    width: 390,
    height: 844,
    mode: "web",
    category: "mobile",
    description: "Tela de celular (iPhone 14).",
  },
  {
    id: "game-hd",
    label: "Game HD",
    width: 1280,
    height: 720,
    mode: "game",
    category: "game",
    description: "HUD em 720p.",
    safeArea: { top: 48, right: 48, bottom: 48, left: 48 },
  },
  {
    id: "game-fhd",
    label: "Game Full HD",
    width: 1920,
    height: 1080,
    mode: "game",
    category: "game",
    description: "HUD em 1080p com safe area.",
    safeArea: { top: 64, right: 64, bottom: 64, left: 64 },
  },
  {
    id: "game-qhd",
    label: "Game QHD",
    width: 2560,
    height: 1440,
    mode: "game",
    category: "game",
    description: "HUD em 1440p.",
    safeArea: { top: 80, right: 80, bottom: 80, left: 80 },
  },
  {
    id: "game-uhd",
    label: "Game 4K",
    width: 3840,
    height: 2160,
    mode: "game",
    category: "game",
    description: "HUD em 4K.",
    safeArea: { top: 120, right: 120, bottom: 120, left: 120 },
  },
  {
    id: "game-mobile",
    label: "Game mobile",
    width: 2340,
    height: 1080,
    mode: "game",
    category: "game",
    description: "Jogo mobile em paisagem.",
    safeArea: { top: 32, right: 56, bottom: 32, left: 56 },
  },
  {
    id: "game-portrait",
    label: "Game retrato",
    width: 1080,
    height: 1920,
    mode: "game",
    category: "game",
    description: "Jogo mobile em retrato.",
    safeArea: { top: 72, right: 32, bottom: 72, left: 32 },
  },
  {
    id: "steam-capsule",
    label: "Steam capsule",
    width: 616,
    height: 353,
    mode: "game",
    category: "social",
    description: "Cápsula principal da Steam.",
  },
  {
    id: "steam-header",
    label: "Steam header",
    width: 460,
    height: 215,
    mode: "game",
    category: "social",
    description: "Cabeçalho da loja da Steam.",
  },
  {
    id: "icon",
    label: "Ícone 512",
    width: 512,
    height: 512,
    mode: "free",
    category: "social",
    description: "Ícone quadrado para loja/launcher.",
  },
  {
    id: "free-canvas",
    label: "Canvas livre",
    width: 1200,
    height: 800,
    mode: "free",
    category: "web",
    description: "Área livre para explorar.",
  },
];

export function presetById(id: string): FramePreset | undefined {
  return FRAME_PRESETS.find((preset) => preset.id === id);
}

export function presetsByMode(mode: FramePreset["mode"]): FramePreset[] {
  return FRAME_PRESETS.filter((preset) => preset.mode === mode);
}

export function safeAreaOf(preset: FramePreset): {
  top: number;
  right: number;
  bottom: number;
  left: number;
} {
  return preset.safeArea ?? { top: 0, right: 0, bottom: 0, left: 0 };
}

export function defaultPresetForMode(mode: FramePreset["mode"]): FramePreset {
  if (mode === "game") return presetById("game-fhd") ?? FRAME_PRESETS[0];
  if (mode === "free") return presetById("free-canvas") ?? FRAME_PRESETS[0];
  return presetById("web-desktop") ?? FRAME_PRESETS[0];
}
