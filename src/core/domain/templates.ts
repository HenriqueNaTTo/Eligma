import { uid } from "@/lib/utils";
import {
  DEFAULT_LAYOUT,
  DEFAULT_TEXT,
  createEllipse,
  createFrame,
  createPage,
  createRect,
  createText,
  gradientPaint,
  lineStroke,
  solidPaint,
} from "./factories";
import { reflowPage } from "./layout";
import { appendNode } from "./scene";
import type { AutoLayout, Page, ProjectMode, SceneNode, TextProps } from "./types";

function layout(overrides: Partial<AutoLayout>): AutoLayout {
  return { ...DEFAULT_LAYOUT, ...overrides };
}

function label(
  content: string,
  x: number,
  y: number,
  width: number,
  height: number,
  style: Partial<TextProps> = {},
  overrides: Partial<SceneNode> = {},
): SceneNode {
  return createText(x, y, width, height, content, {
    name: content.slice(0, 48),
    ...overrides,
    text: { ...DEFAULT_TEXT, ...style, content },
  });
}

function rect(
  x: number,
  y: number,
  width: number,
  height: number,
  color: string,
  overrides: Partial<SceneNode> = {},
): SceneNode {
  return createRect(x, y, width, height, { fills: [solidPaint(color)], ...overrides });
}

function frame(
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  color: string,
  overrides: Partial<SceneNode> = {},
): SceneNode {
  return createFrame(x, y, width, height, {
    name,
    fills: [solidPaint(color)],
    ...overrides,
  });
}

interface Build {
  page: Page;
  add: (node: SceneNode, parentId?: string | null) => SceneNode;
}

function createBuild(name: string, background: string): Build {
  const page = createPage(name, background);
  return {
    page,
    add(node, parentId = null) {
      appendNode(page, node, parentId);
      return node;
    },
  };
}

function buildGameHud(): Page {
  const build = createBuild("HUD de jogo", "#070b10");
  const root = build.add(
    frame("HUD 1920×1080", 0, 0, 1920, 1080, "#070b10", {
      name: "HUD Full HD",
      clip: true,
      fills: [gradientPaint([{ offset: 0, color: "#0a1524" }, { offset: 0.5, color: "#0a0f18" }, { offset: 1, color: "#05070b" }], 160)],
    }),
  );

  const topbar = build.add(
    frame("Barra superior", 0, 0, 1920, 72, "#0b1220", {
      opacity: 0.94,
      strokes: [lineStroke("#1b2b45", 1)],
    }),
    root.id,
  );
  build.add(label("ELIGMA // SETOR 07", 40, 22, 520, 28, { fontSize: 18, fontWeight: 700, letterSpacing: 2.4 }), topbar.id);
  build.add(label("● ONLINE   FPS 144   PING 18ms", 1340, 24, 540, 24, { fontSize: 13, fontWeight: 500, color: "#7f9bbd", align: "right" }), topbar.id);

  const panel = build.add(
    frame("Painel do jogador", 48, 96, 392, 140, "#0d1727", {
      opacity: 0.95,
      strokes: [lineStroke("#233a59", 1)],
      radius: [6, 6, 6, 6],
      effects: [
        {
          id: uid("effect"),
          kind: "shadow",
          type: "drop",
          x: 0,
          y: 14,
          blur: 36,
          spread: -18,
          color: "rgba(0,0,0,0.6)",
          visible: true,
        },
      ],
      layout: layout({ mode: "horizontal", gap: 14, padding: [16, 18, 16, 16], counter: "center" }),
    }),
    root.id,
  );
  const avatar = build.add(
    createEllipse(0, 0, 96, 96, {
      name: "Retrato",
      fills: [gradientPaint([{ offset: 0, color: "#38bdf8" }, { offset: 1, color: "#6366f1" }], 135)],
      strokes: [lineStroke("#8bd5ff", 2)],
    }),
    panel.id,
  );
  void avatar;
  const info = build.add(
    frame("Informações", 0, 0, 250, 104, "#0d1727", {
      fills: [],
      layout: layout({ mode: "vertical", gap: 7, padding: [0, 0, 0, 0], width: "fill", height: "hug" }),
    }),
    panel.id,
  );
  build.add(label("ARIA VOSS", 0, 0, 250, 24, { fontSize: 20, fontWeight: 700, letterSpacing: 1 }), info.id);
  build.add(label("Nível 12 · Guardiã", 0, 0, 250, 18, { fontSize: 12, color: "#7f9bbd" }), info.id);
  build.add(
    frame("Barra de vida", 0, 0, 250, 12, "#2a1220", {
      radius: [3, 3, 3, 3],
      layout: layout({ mode: "horizontal", padding: [0, 0, 0, 0], gap: 0 }),
    }),
    info.id,
  );
  build.add(rect(0, 0, 184, 12, "#ef4444", { radius: [3, 3, 0, 0] }), info.id);
  build.add(
    frame("Barra de energia", 0, 0, 250, 8, "#122238", {
      radius: [3, 3, 3, 3],
      layout: layout({ mode: "horizontal", padding: [0, 0, 0, 0], gap: 0 }),
    }),
    info.id,
  );
  build.add(rect(0, 0, 160, 8, "#38bdf8", { radius: [3, 3, 0, 0] }), info.id);

  const minimap = build.add(
    frame("Minimapa", 1600, 96, 272, 196, "#0a1422", {
      strokes: [lineStroke("#233a59", 1)],
      radius: [4, 4, 4, 4],
      clip: true,
    }),
    root.id,
  );
  build.add(rect(0, 0, 272, 28, "#0e1b2c"), minimap.id);
  build.add(label("SETOR 07", 12, 6, 180, 16, { fontSize: 11, fontWeight: 700, letterSpacing: 1.8, color: "#9fc3ea" }), minimap.id);
  build.add(createEllipse(180, 92, 14, 14, { name: "Jogador", fills: [solidPaint("#38bdf8")] }), minimap.id);
  build.add(rect(28, 50, 62, 38, "#10253a"), minimap.id);
  build.add(rect(104, 42, 44, 58, "#10253a"), minimap.id);
  build.add(rect(164, 130, 70, 30, "#10253a"), minimap.id);
  build.add(rect(210, 44, 30, 34, "#10253a"), minimap.id);

  const hotbar = build.add(
    frame("Hotbar", 660, 936, 600, 84, "#0a111d", {
      strokes: [lineStroke("#233a59", 1)],
      radius: [6, 6, 6, 6],
      opacity: 0.96,
      layout: layout({ mode: "horizontal", gap: 8, padding: [10, 10, 10, 10], primary: "center", counter: "center" }),
    }),
    root.id,
  );
  const slots = ["1", "2", "3", "4", "5", "6"];
  for (const [index, key] of slots.entries()) {
    const slot = build.add(
      frame(`Slot ${key}`, 0, 0, 64, 64, index === 0 ? "#16324f" : "#0e1a2a", {
        strokes: [lineStroke(index === 0 ? "#38bdf8" : "#233a59", index === 0 ? 2 : 1)],
        radius: [4, 4, 4, 4],
      }),
      hotbar.id,
    );
    build.add(label(key, 4, 4, 14, 12, { fontSize: 9, fontWeight: 700, color: "#7fa6cf", autoHeight: false }), slot.id);
    build.add(rect(16, 20, 32, 32, index === 0 ? "#38bdf8" : "#27405c", { radius: [3, 3, 3, 3], opacity: 0.85 }), slot.id);
  }

  build.add(rect(0, 1072, 1920, 8, "#0b1220"), root.id);
  build.add(rect(0, 1072, 640, 8, "#38bdf8"), root.id);
  build.add(label("WASD mover   ·   E interagir   ·   Q habilidade   ·   TAB mapa", 0, 1004, 1920, 20, { fontSize: 13, color: "#7f9bbd", align: "center", autoHeight: false }), root.id);

  build.add(createEllipse(948, 528, 24, 24, { name: "Mira", fills: [], strokes: [lineStroke("#e2f5ff", 2)] }), root.id);
  build.add(rect(956, 516, 2, 10, "#e2f5ff"), root.id);
  build.add(rect(956, 554, 2, 10, "#e2f5ff"), root.id);
  build.add(rect(936, 538, 10, 2, "#e2f5ff"), root.id);
  build.add(rect(974, 538, 10, 2, "#e2f5ff"), root.id);

  reflowPage(build.page);
  return build.page;
}

function buildGameMenu(): Page {
  const build = createBuild("Menu de jogo", "#080a12");
  const root = build.add(
    frame("Menu principal", 0, 0, 1920, 1080, "#080a12", {
      fills: [gradientPaint([{ offset: 0, color: "#0a1020" }, { offset: 0.55, color: "#101a2e" }, { offset: 1, color: "#05070c" }], 180)],
      clip: true,
    }),
  );
  build.add(
    createEllipse(1180, 120, 620, 620, {
      name: "Halo",
      fills: [gradientPaint([{ offset: 0, color: "rgba(56,189,248,0.32)" }, { offset: 1, color: "rgba(56,189,248,0)" }], 90)],
    }),
    root.id,
  );
  build.add(
    createEllipse(1320, 280, 320, 320, {
      name: "Núcleo",
      fills: [gradientPaint([{ offset: 0, color: "#7dd3fc" }, { offset: 0.55, color: "#3b82f6" }, { offset: 1, color: "#312e81" }], 150)],
    }),
    root.id,
  );
  build.add(createEllipse(1360, 320, 240, 240, { name: "Brilho", fills: [gradientPaint([{ offset: 0, color: "rgba(255,255,255,0.8)" }, { offset: 1, color: "rgba(255,255,255,0)" }], 90)], opacity: 0.35 }), root.id);

  build.add(label("ELIGMA", 160, 250, 900, 120, { fontSize: 104, fontWeight: 700, letterSpacing: -3, lineHeight: 1 }), root.id);
  build.add(label("SAGA DO NÚCLEO", 166, 372, 700, 28, { fontSize: 20, fontWeight: 600, letterSpacing: 9, color: "#7dd3fc" }), root.id);
  build.add(label("Um mundo fragmentado. Uma última interface.", 166, 416, 700, 26, { fontSize: 16, color: "#94a3b8" }), root.id);

  const menu = build.add(
    frame("Menu", 160, 520, 420, 300, "transparent", {
      fills: [],
      layout: layout({ mode: "vertical", gap: 12, padding: [0, 0, 0, 0], width: "fixed", height: "hug" }),
    }),
    root.id,
  );
  const items = ["Continuar", "Novo jogo", "Opções", "Créditos", "Sair"];
  for (const [index, item] of items.entries()) {
    const button = build.add(
      frame(`Botão ${item}`, 0, 0, 420, 52, index === 0 ? "#12324d" : "rgba(10,20,34,0.82)", {
        radius: [3, 3, 3, 3],
        strokes: [lineStroke(index === 0 ? "#38bdf8" : "#1d3350", 1)],
        layout: layout({ mode: "horizontal", padding: [0, 20, 0, 20], gap: 12, counter: "center" }),
      }),
      menu.id,
    );
    build.add(label(String(index + 1).padStart(2, "0"), 0, 0, 24, 18, { fontSize: 12, fontWeight: 700, color: index === 0 ? "#7dd3fc" : "#4f6a8a", autoHeight: false }), button.id);
    build.add(label(item, 0, 0, 300, 22, { fontSize: 17, fontWeight: index === 0 ? 600 : 500, color: index === 0 ? "#e0f2fe" : "#9fb3c8", autoHeight: false }), button.id);
  }

  build.add(label("v0.1  ·  build local  ·  Eligma", 160, 940, 700, 20, { fontSize: 12, color: "#64748b" }), root.id);
  build.add(label("Aperte ENTER para continuar", 1180, 900, 600, 22, { fontSize: 13, color: "#7dd3fc", align: "right" }), root.id);

  reflowPage(build.page);
  return build.page;
}

function buildWebLanding(): Page {
  const build = createBuild("Landing page", "#0b0d12");
  const root = build.add(
    frame("Landing desktop", 0, 0, 1440, 900, "#0b0d12", {
      fills: [gradientPaint([{ offset: 0, color: "#0b0d12" }, { offset: 0.65, color: "#0d1018" }, { offset: 1, color: "#0a0c11" }], 180)],
      clip: true,
    }),
  );

  const nav = build.add(
    frame("Navegação", 0, 0, 1440, 72, "transparent", {
      fills: [],
      strokes: [lineStroke("#1b2230", 1)],
      layout: layout({ mode: "horizontal", padding: [0, 64, 0, 64], gap: 28, counter: "center" }),
    }),
    root.id,
  );
  build.add(rect(0, 0, 30, 30, "#3b82f6", { radius: [2, 2, 2, 2] }), nav.id);
  build.add(label("Eligma", 0, 0, 120, 24, { fontSize: 17, fontWeight: 700, autoHeight: false }), nav.id);
  build.add(label("Produto", 0, 0, 100, 20, { fontSize: 13, color: "#98a2b3", autoHeight: false }), nav.id);
  build.add(label("Templates", 0, 0, 100, 20, { fontSize: 13, color: "#98a2b3", autoHeight: false }), nav.id);
  build.add(label("Docs", 0, 0, 80, 20, { fontSize: 13, color: "#98a2b3", autoHeight: false }), nav.id);
  const navButton = build.add(
    frame("Botão baixar", 0, 0, 128, 38, "#3b82f6", {
      radius: [2, 2, 2, 2],
      layout: layout({ mode: "horizontal", padding: [0, 16, 0, 16], counter: "center", primary: "center" }),
    }),
    nav.id,
  );
  build.add(label("Baixar", 0, 0, 96, 20, { fontSize: 13, fontWeight: 600, color: "#ffffff", align: "center", autoHeight: false }), navButton.id);

  const hero = build.add(
    frame("Hero", 64, 132, 1312, 404, "transparent", {
      fills: [],
      layout: layout({ mode: "horizontal", padding: [0, 0, 0, 0], gap: 56, counter: "center" }),
    }),
    root.id,
  );
  const heroCopy = build.add(
    frame("Copy", 0, 0, 620, 360, "transparent", {
      fills: [],
      layout: layout({ mode: "vertical", padding: [0, 0, 0, 0], gap: 18, width: "fixed", height: "hug" }),
    }),
    hero.id,
  );
  build.add(label("EDITOR DE INTERFACES · LOCAL-FIRST", 0, 0, 620, 18, { fontSize: 12, fontWeight: 600, letterSpacing: 2.4, color: "#60a5fa" }), heroCopy.id);
  build.add(label("Desenhe a interface.\nExporte para o jogo ou para a web.", 0, 0, 620, 146, { fontSize: 54, fontWeight: 700, lineHeight: 1.06, letterSpacing: -2.2 }), heroCopy.id);
  build.add(label("Frames, auto-layout, componentes e tokens em um editor offline. Gere PNG, SVG, HTML e atlas com 9-slice sem sair do app.", 0, 0, 560, 76, { fontSize: 16, lineHeight: 1.6, color: "#98a2b3" }), heroCopy.id);
  const actions = build.add(
    frame("Ações", 0, 0, 420, 46, "transparent", {
      fills: [],
      layout: layout({ mode: "horizontal", padding: [0, 0, 0, 0], gap: 12 }),
    }),
    heroCopy.id,
  );
  const primary = build.add(
    frame("CTA principal", 0, 0, 158, 46, "#3b82f6", {
      radius: [2, 2, 2, 2],
      layout: layout({ mode: "horizontal", padding: [0, 18, 0, 18], counter: "center", primary: "center" }),
    }),
    actions.id,
  );
  build.add(label("Baixar grátis", 0, 0, 130, 20, { fontSize: 14, fontWeight: 600, color: "#ffffff", align: "center", autoHeight: false }), primary.id);
  const secondary = build.add(
    frame("CTA secundário", 0, 0, 180, 46, "transparent", {
      fills: [],
      radius: [2, 2, 2, 2],
      strokes: [lineStroke("#2b3546", 1)],
      layout: layout({ mode: "horizontal", padding: [0, 18, 0, 18], counter: "center", primary: "center" }),
    }),
    actions.id,
  );
  build.add(label("Ver templates", 0, 0, 150, 20, { fontSize: 14, fontWeight: 500, align: "center", autoHeight: false }), secondary.id);

  const preview = build.add(
    frame("Prévia do editor", 0, 0, 636, 404, "#12151c", {
      radius: [4, 4, 4, 4],
      strokes: [lineStroke("#232b3a", 1)],
      effects: [
        {
          id: uid("effect"),
          kind: "shadow",
          type: "drop",
          x: 0,
          y: 24,
          blur: 60,
          spread: -24,
          color: "rgba(0,0,0,0.7)",
          visible: true,
        },
      ],
      clip: true,
    }),
    hero.id,
  );
  build.add(rect(0, 0, 636, 34, "#0d1016"), preview.id);
  build.add(createEllipse(14, 13, 8, 8, { name: "Semáforo", fills: [solidPaint("#ef4444")] }), preview.id);
  build.add(createEllipse(28, 13, 8, 8, { name: "Semáforo", fills: [solidPaint("#f59e0b")] }), preview.id);
  build.add(createEllipse(42, 13, 8, 8, { name: "Semáforo", fills: [solidPaint("#22c55e")] }), preview.id);
  build.add(rect(0, 34, 148, 370, "#0f1218"), preview.id);
  build.add(rect(148, 34, 488, 370, "#151a22"), preview.id);
  for (let index = 0; index < 5; index += 1) {
    build.add(rect(18, 60 + index * 30, 112, 14, index === 0 ? "#233044" : "#1a2230", { radius: [2, 2, 2, 2] }), preview.id);
  }
  build.add(label("HUD · Full HD", 176, 58, 220, 20, { fontSize: 12, fontWeight: 600, color: "#cbd5e1" }), preview.id);
  build.add(rect(176, 88, 300, 168, "#0c1420", { radius: [3, 3, 3, 3], strokes: [lineStroke("#2a3a50", 1)] }), preview.id);
  build.add(rect(492, 88, 120, 78, "#101d2d", { radius: [3, 3, 3, 3], strokes: [lineStroke("#2a3a50", 1)] }), preview.id);
  build.add(rect(492, 178, 120, 78, "#101d2d", { radius: [3, 3, 3, 3], strokes: [lineStroke("#2a3a50", 1)] }), preview.id);
  build.add(rect(176, 274, 436, 8, "#1e293b", { radius: [2, 2, 2, 2] }), preview.id);
  build.add(rect(176, 274, 286, 8, "#3b82f6", { radius: [2, 2, 2, 2] }), preview.id);
  build.add(rect(176, 300, 212, 72, "#0c1420", { radius: [3, 3, 3, 3], strokes: [lineStroke("#2a3a50", 1)] }), preview.id);
  build.add(rect(404, 300, 208, 72, "#0c1420", { radius: [3, 3, 3, 3], strokes: [lineStroke("#2a3a50", 1)] }), preview.id);

  const features = build.add(
    frame("Recursos", 64, 612, 1312, 220, "transparent", {
      fills: [],
      layout: layout({ mode: "horizontal", padding: [0, 0, 0, 0], gap: 16, counter: "stretch" }),
    }),
    root.id,
  );
  const cards = [
    ["Auto-layout", "Empilhe cards, barras e menus com gap, padding e hug/fill."],
    ["Componentes", "Crie um botão uma vez e reutilize com overrides por instância."],
    ["Exportação", "PNG, SVG, HTML+CSS, Tailwind e atlas 9-slice para Godot e Unity."],
  ];
  for (const [title, body] of cards) {
    const card = build.add(
      frame(title, 0, 0, 426, 220, "#11151d", {
        radius: [3, 3, 3, 3],
        strokes: [lineStroke("#222a38", 1)],
        layout: layout({ mode: "vertical", padding: [24, 24, 24, 24], gap: 10, width: "fixed", height: "fill" }),
      }),
      features.id,
    );
    build.add(label(title, 0, 0, 378, 26, { fontSize: 18, fontWeight: 600 }), card.id);
    build.add(label(body, 0, 0, 378, 72, { fontSize: 14, lineHeight: 1.6, color: "#98a2b3" }), card.id);
  }

  build.add(label("Eligma · interfaces para jogos e web", 64, 868, 1312, 18, { fontSize: 11, color: "#5b667a" }), root.id);

  reflowPage(build.page);
  return build.page;
}

function buildDashboard(): Page {
  const build = createBuild("Dashboard", "#0f1115");
  const root = build.add(frame("Dashboard", 0, 0, 1440, 900, "#0f1115", { clip: true }));

  const sidebar = build.add(
    frame("Sidebar", 0, 0, 248, 900, "#11141b", {
      strokes: [lineStroke("#202632", 1)],
      layout: layout({ mode: "vertical", padding: [22, 14, 18, 14], gap: 6 }),
    }),
    root.id,
  );
  build.add(label("ELIGMA", 0, 0, 200, 26, { fontSize: 15, fontWeight: 700, letterSpacing: 1.6 }), sidebar.id);
  build.add(label("Workspace", 0, 0, 200, 18, { fontSize: 11, color: "#64748b" }), sidebar.id);
  const navItems = ["Visão geral", "Projetos", "Componentes", "Assets", "Exportações", "Configurações"];
  for (const [index, item] of navItems.entries()) {
    const itemFrame = build.add(
      frame(item, 0, 0, 220, 38, index === 0 ? "#18202d" : "transparent", {
        fills: index === 0 ? [solidPaint("#18202d")] : [],
        radius: [2, 2, 2, 2],
        layout: layout({ mode: "horizontal", padding: [0, 10, 0, 10], counter: "center" }),
      }),
      sidebar.id,
    );
    build.add(rect(0, 0, 6, 6, index === 0 ? "#3b82f6" : "#334155", { radius: [999, 999, 999, 999] }), itemFrame.id);
    build.add(label(item, 0, 0, 180, 20, { fontSize: 12.5, color: index === 0 ? "#e2e8f0" : "#94a3b8", autoHeight: false }), itemFrame.id);
  }

  const header = build.add(
    frame("Header", 248, 0, 1192, 72, "#0f1115", {
      strokes: [lineStroke("#202632", 1)],
      layout: layout({ mode: "horizontal", padding: [0, 32, 0, 32], counter: "center", gap: 16 }),
    }),
    root.id,
  );
  build.add(label("Visão geral", 0, 0, 300, 26, { fontSize: 18, fontWeight: 600 }), header.id);
  build.add(label("Última edição agora", 700, 0, 220, 20, { fontSize: 12, color: "#64748b", align: "right" }), header.id);
  build.add(createEllipse(0, 0, 32, 32, { name: "Avatar", fills: [gradientPaint([{ offset: 0, color: "#38bdf8" }, { offset: 1, color: "#6366f1" }], 135)] }), header.id);

  const stats = build.add(
    frame("Estatísticas", 280, 104, 1120, 120, "transparent", {
      fills: [],
      layout: layout({ mode: "horizontal", padding: [0, 0, 0, 0], gap: 16, counter: "stretch" }),
    }),
    root.id,
  );
  const statCards = [
    ["Projetos", "12", "+3 esta semana"],
    ["Componentes", "48", "6 bibliotecas"],
    ["Exportações", "27", "8 PNG · 4 HTML"],
  ];
  for (const [name, value, hint] of statCards) {
    const card = build.add(
      frame(name, 0, 0, 362, 120, "#141922", {
        radius: [3, 3, 3, 3],
        strokes: [lineStroke("#232b3a", 1)],
        layout: layout({ mode: "vertical", padding: [18, 18, 18, 18], gap: 4, width: "fixed", height: "fill" }),
      }),
      stats.id,
    );
    build.add(label(name, 0, 0, 326, 18, { fontSize: 12, color: "#94a3b8" }), card.id);
    build.add(label(value, 0, 0, 326, 34, { fontSize: 28, fontWeight: 700, letterSpacing: -0.8 }), card.id);
    build.add(label(hint, 0, 0, 326, 16, { fontSize: 11, color: "#64748b" }), card.id);
  }

  const chart = build.add(
    frame("Atividade", 280, 248, 724, 320, "#141922", {
      radius: [3, 3, 3, 3],
      strokes: [lineStroke("#232b3a", 1)],
      layout: layout({ mode: "vertical", padding: [22, 22, 22, 22], gap: 16 }),
    }),
    root.id,
  );
  build.add(label("Atividade de edição", 0, 0, 680, 20, { fontSize: 14, fontWeight: 600 }), chart.id);
  const bars = build.add(
    frame("Barras", 0, 0, 680, 230, "transparent", {
      fills: [],
      layout: layout({ mode: "horizontal", padding: [0, 0, 0, 0], gap: 10, counter: "end" }),
    }),
    chart.id,
  );
  const heights = [64, 98, 76, 142, 118, 168, 130, 186, 150, 204, 172, 190];
  for (const [index, height] of heights.entries()) {
    const column = build.add(
      frame(`Dia ${index + 1}`, 0, 0, 44, height, index === 9 ? "#3b82f6" : "#1f2a3a", {
        fills: [solidPaint(index === 9 ? "#3b82f6" : "#1f2a3a")],
        radius: [2, 2, 0, 0],
      }),
      bars.id,
    );
    void column;
  }

  const side = build.add(
    frame("Resumo", 1028, 248, 372, 320, "#141922", {
      radius: [3, 3, 3, 3],
      strokes: [lineStroke("#232b3a", 1)],
      layout: layout({ mode: "vertical", padding: [22, 22, 22, 22], gap: 12 }),
    }),
    root.id,
  );
  build.add(label("Distribuição", 0, 0, 328, 20, { fontSize: 14, fontWeight: 600 }), side.id);
  const rows = [
    ["Jogos", "58%", "#38bdf8"],
    ["Web", "27%", "#a855f7"],
    ["Outros", "15%", "#22c55e"],
  ];
  for (const [name, value, color] of rows) {
    const row = build.add(
      frame(name, 0, 0, 328, 26, "transparent", {
        fills: [],
        layout: layout({ mode: "horizontal", padding: [0, 0, 0, 0], counter: "center", width: "fill" }),
      }),
      side.id,
    );
    build.add(rect(0, 0, 10, 10, color, { radius: [999, 999, 999, 999] }), row.id);
    build.add(label(name, 0, 0, 200, 18, { fontSize: 12, color: "#cbd5e1", autoHeight: false }), row.id);
    build.add(label(value, 0, 0, 70, 18, { fontSize: 12, fontWeight: 600, align: "right", autoHeight: false }), row.id);
  }

  const table = build.add(
    frame("Projetos recentes", 280, 592, 1120, 260, "#141922", {
      radius: [3, 3, 3, 3],
      strokes: [lineStroke("#232b3a", 1)],
      layout: layout({ mode: "vertical", padding: [20, 22, 20, 22], gap: 0 }),
    }),
    root.id,
  );
  build.add(label("Projetos recentes", 0, 0, 1076, 22, { fontSize: 14, fontWeight: 600 }), table.id);
  const tableRows = ["HUD · Starfall", "Landing · Eligma", "Menu · Núcleo", "Mobile · Orbit"];
  for (const row of tableRows) {
    const rowFrame = build.add(
      frame(row, 0, 0, 1076, 46, "transparent", {
        fills: [],
        strokes: [lineStroke("#1f2632", 1)],
        layout: layout({ mode: "horizontal", padding: [0, 0, 0, 0], counter: "center", width: "fill" }),
      }),
      table.id,
    );
    build.add(label(row, 0, 0, 700, 20, { fontSize: 12, color: "#cbd5e1", autoHeight: false }), rowFrame.id);
    build.add(label("Editado hoje", 0, 0, 220, 20, { fontSize: 11, color: "#64748b", autoHeight: false }), rowFrame.id);
    build.add(label("Abrir", 0, 0, 80, 20, { fontSize: 11, color: "#60a5fa", align: "right", autoHeight: false }), rowFrame.id);
  }

  reflowPage(build.page);
  return build.page;
}

function buildMobile(): Page {
  const build = createBuild("App mobile", "#0b0f14");
  const root = build.add(frame("App mobile", 0, 0, 390, 844, "#0b0f14", { clip: true }), null);

  build.add(label("9:41", 24, 14, 60, 18, { fontSize: 12, fontWeight: 600 }), root.id);
  build.add(label("●●●  5G  ▮", 268, 14, 100, 18, { fontSize: 11, color: "#94a3b8", align: "right" }), root.id);

  const header = build.add(
    frame("Cabeçalho", 20, 52, 350, 48, "transparent", {
      fills: [],
      layout: layout({ mode: "horizontal", padding: [0, 0, 0, 0], counter: "center", gap: 12 }),
    }),
    root.id,
  );
  build.add(createEllipse(0, 0, 40, 40, { name: "Avatar", fills: [gradientPaint([{ offset: 0, color: "#22d3ee" }, { offset: 1, color: "#6366f1" }], 135)] }), header.id);
  build.add(label("Bom dia, Elias", 0, 0, 220, 20, { fontSize: 15, fontWeight: 600 }), header.id);
  build.add(label("●  sincronizado", 0, 0, 200, 16, { fontSize: 10, color: "#22c55e" }), header.id);

  const balance = build.add(
    frame("Saldo", 20, 120, 350, 150, "#111a27", {
      radius: [6, 6, 6, 6],
      strokes: [lineStroke("#22344b", 1)],
      layout: layout({ mode: "vertical", padding: [20, 20, 20, 20], gap: 6 }),
    }),
    root.id,
  );
  build.add(label("SALDO DISPONÍVEL", 0, 0, 310, 16, { fontSize: 10, fontWeight: 600, letterSpacing: 1.6, color: "#7f9bbd" }), balance.id);
  build.add(label("R$ 12.480,00", 0, 0, 310, 38, { fontSize: 30, fontWeight: 700, letterSpacing: -1 }), balance.id);
  build.add(label("+8,2% este mês", 0, 0, 310, 18, { fontSize: 11, color: "#22c55e" }), balance.id);

  const actions = build.add(
    frame("Ações", 20, 286, 350, 72, "transparent", {
      fills: [],
      layout: layout({ mode: "horizontal", padding: [0, 0, 0, 0], gap: 10, counter: "stretch" }),
    }),
    root.id,
  );
  for (const [name, color] of [["Enviar", "#3b82f6"], ["Receber", "#22c55e"], ["Investir", "#a855f7"]] as const) {
    const action = build.add(
      frame(name, 0, 0, 110, 72, "#111a27", {
        radius: [4, 4, 4, 4],
        strokes: [lineStroke("#22344b", 1)],
        layout: layout({ mode: "vertical", padding: [12, 12, 12, 12], gap: 6, primary: "center", counter: "center" }),
      }),
      actions.id,
    );
    build.add(createEllipse(0, 0, 24, 24, { name: name, fills: [solidPaint(color)] }), action.id);
    build.add(label(name, 0, 0, 90, 16, { fontSize: 11, align: "center", color: "#cbd5e1" }), action.id);
  }

  const list = build.add(
    frame("Atividade", 20, 380, 350, 340, "transparent", {
      fills: [],
      layout: layout({ mode: "vertical", padding: [0, 0, 0, 0], gap: 10 }),
    }),
    root.id,
  );
  build.add(label("Atividade recente", 0, 0, 350, 20, { fontSize: 13, fontWeight: 600 }), list.id);
  const items = [
    ["HUD · Starfall", "Exportado em PNG @2x", "+ R$ 320,00", "#38bdf8"],
    ["Landing · Eligma", "Publicado na Vercel", "+ R$ 890,00", "#a855f7"],
    ["Menu · Núcleo", "3 componentes novos", "+ R$ 240,00", "#22c55e"],
    ["Atlas · Orbit", "9-slice atualizado", "+ R$ 120,00", "#f59e0b"],
  ];
  for (const [title, subtitle, value, color] of items) {
    const item = build.add(
      frame(title, 0, 0, 350, 64, "#111a27", {
        radius: [4, 4, 4, 4],
        strokes: [lineStroke("#1c2a3a", 1)],
        layout: layout({ mode: "horizontal", padding: [12, 14, 12, 14], gap: 12, counter: "center" }),
      }),
      list.id,
    );
    build.add(createEllipse(0, 0, 36, 36, { name: "Ícone", fills: [solidPaint(color)], opacity: 0.9 }), item.id);
    build.add(label(title, 0, 0, 190, 18, { fontSize: 12, fontWeight: 600 }), item.id);
    build.add(label(subtitle, 0, 0, 190, 16, { fontSize: 10, color: "#7f9bbd" }), item.id);
    build.add(label(value, 0, 0, 90, 18, { fontSize: 11, fontWeight: 600, color: "#22c55e", align: "right" }), item.id);
  }

  const tabbar = build.add(
    frame("Tab bar", 0, 768, 390, 76, "#0d131c", {
      strokes: [lineStroke("#1c2a3a", 1)],
      layout: layout({ mode: "horizontal", padding: [12, 24, 20, 24], gap: 24, primary: "space-between", counter: "center" }),
    }),
    root.id,
  );
  for (const [name, active] of [["Início", true], ["Projetos", false], ["Assets", false], ["Perfil", false]] as const) {
    const tab = build.add(
      frame(name, 0, 0, 70, 40, "transparent", {
        fills: [],
        layout: layout({ mode: "vertical", padding: [0, 0, 0, 0], gap: 4, primary: "center", counter: "center" }),
      }),
      tabbar.id,
    );
    build.add(rect(0, 0, 16, 16, active ? "#3b82f6" : "#334155", { radius: [3, 3, 3, 3] }), tab.id);
    build.add(label(name, 0, 0, 70, 12, { fontSize: 9, align: "center", color: active ? "#93c5fd" : "#64748b" }), tab.id);
  }

  reflowPage(build.page);
  return build.page;
}

export interface TemplateDef {
  id: string;
  name: string;
  description: string;
  mode: ProjectMode;
  accent: string;
  build: () => Page;
}

export const TEMPLATES: TemplateDef[] = [
  {
    id: "game-hud",
    name: "HUD de jogo",
    description: "HUD 1920×1080 com painel do jogador, minimapa, hotbar e barras.",
    mode: "game",
    accent: "#38bdf8",
    build: buildGameHud,
  },
  {
    id: "game-menu",
    name: "Menu de jogo",
    description: "Tela de menu principal em 1080p com menu e arte de fundo.",
    mode: "game",
    accent: "#a855f7",
    build: buildGameMenu,
  },
  {
    id: "web-landing",
    name: "Landing page",
    description: "Hero, navegação e cards de recursos para um site de produto.",
    mode: "web",
    accent: "#3b82f6",
    build: buildWebLanding,
  },
  {
    id: "dashboard",
    name: "Dashboard",
    description: "Sidebar, estatísticas, gráfico e tabela para um painel web.",
    mode: "web",
    accent: "#22c55e",
    build: buildDashboard,
  },
  {
    id: "mobile-app",
    name: "App mobile",
    description: "Tela mobile 390×844 com cards, ações e tab bar.",
    mode: "web",
    accent: "#f59e0b",
    build: buildMobile,
  },
];

export function templateById(id: string): TemplateDef | undefined {
  return TEMPLATES.find((template) => template.id === id);
}

export function buildTemplatePage(id: string): Page | null {
  const template = templateById(id);
  return template ? template.build() : null;
}

export function createComponentsPage(): Page {
  const page = createPage("Componentes", "#141414");
  return page;
}
