import type { FeatureId, PlatformId, TemplateId } from "./data";

export type Locale = "pt" | "en" | "es" | "zh";

export const LOCALES: { id: Locale; label: string; short: string }[] = [
  { id: "pt", label: "Português", short: "PT" },
  { id: "en", label: "English", short: "EN" },
  { id: "es", label: "Español", short: "ES" },
  { id: "zh", label: "中文", short: "中" },
];

export type TabId = "principal" | "funcionalidades" | "templates" | "downloads" | "documentacao" | "sobre" | "contato";

export const NAV_TABS: TabId[] = ["principal", "funcionalidades", "templates", "downloads", "documentacao", "sobre", "contato"];

export interface FeatureCopy {
  title: string;
  description: string;
}

export interface SiteCopy {
  language: string;
  nav: Record<TabId, string>;
  hero: {
    badge: string;
    titleA: string;
    titleB: string;
    subtitle: string;
    primary: string;
    secondary: string;
    note: string;
  };
  stats: string[];
  preview: {
    label: string;
    game: string;
    web: string;
    mobile: string;
    layers: string;
    canvas: string;
    inspector: string;
    export: string;
  };
  featuresSection: { eyebrow: string; title: string; subtitle: string };
  features: Record<FeatureId, FeatureCopy>;
  game: { eyebrow: string; title: string; description: string; bullets: string[]; cta: string };
  web: { eyebrow: string; title: string; description: string; bullets: string[]; cta: string };
  templatesSection: { eyebrow: string; title: string; subtitle: string };
  templates: Record<TemplateId, { name: string; description: string }>;
  downloadsSection: { eyebrow: string; title: string; subtitle: string; button: string; note: string };
  platforms: Record<PlatformId, string>;
  docsSection: { eyebrow: string; title: string; subtitle: string; empty: string };
  updatesSection: { eyebrow: string; title: string; subtitle: string };
  aboutSection: { eyebrow: string; title: string; body: string[]; stack: string };
  contactSection: { eyebrow: string; title: string; body: string; issues: string; newIssue: string };
  footer: { tagline: string; product: string; resources: string; project: string; license: string; made: string };
  free: string;
  version: string;
  download: string;
  backHome: string;
}

export const SITE: Record<Locale, SiteCopy> = {
  pt: {
    language: "Idioma",
    nav: {
      principal: "Início",
      funcionalidades: "Recursos",
      templates: "Templates",
      downloads: "Downloads",
      documentacao: "Documentação",
      sobre: "Sobre",
      contato: "Contato",
    },
    hero: {
      badge: "Editor local-first · v0.1",
      titleA: "Desenhe a interface.",
      titleB: "Exporte para o jogo ou para a web.",
      subtitle:
        "Frames, auto-layout, componentes e tokens em um editor offline. Gere PNG, SVG, HTML e atlas 9-slice sem sair do app.",
      primary: "Baixar grátis",
      secondary: "Ver templates",
      note: "Windows, Linux e macOS · sem login · seus arquivos ficam no seu computador",
    },
    stats: ["formatos de exportação", "idiomas", "contas necessárias", "offline"],
    preview: {
      label: "Prévia do editor",
      game: "HUD de jogo",
      web: "Landing page",
      mobile: "App mobile",
      layers: "Camadas",
      canvas: "Canvas",
      inspector: "Inspector",
      export: "Exportar",
    },
    featuresSection: {
      eyebrow: "Feito para prototipar de verdade",
      title: "Do frame vazio ao arquivo final",
      subtitle:
        "O Eligma combina o fluxo visual de um editor de interfaces com a saída que jogos e sites precisam.",
    },
    features: {
      frames: {
        title: "Frames e páginas",
        description: "Artboards para cada tela, com presets de 720p a 4K e breakpoints web.",
      },
      autolayout: {
        title: "Auto-layout",
        description: "Pilhas horizontais e verticais com gap, padding, hug e fill que se ajustam sozinhas.",
      },
      components: {
        title: "Componentes",
        description: "Transforme um frame em símbolo e reutilize com overrides por instância.",
      },
      tokens: {
        title: "Tokens e estilos",
        description: "Cores, tipografia e efeitos compartilhados para manter o produto consistente.",
      },
      game: {
        title: "Game UI",
        description: "Safe areas, HUDs, 9-slice e escala para 1080p, QHD, 4K e mobile.",
      },
      export: {
        title: "Exportação real",
        description: "PNG em 1×–4×, SVG, HTML+CSS, Tailwind, JSON e atlas com pivô e 9-slice.",
      },
      prototype: {
        title: "Protótipos",
        description: "Ligue frames com hotspots e apresente o fluxo em tela cheia.",
      },
      offline: {
        title: "100% offline",
        description: "Autosave em IndexedDB, arquivos .eligma e backups locais. Nada de nuvem.",
      },
      templates: {
        title: "Templates",
        description: "Comece com HUDs, menus, dashboards, landing pages e apps mobile editáveis.",
      },
    },
    game: {
      eyebrow: "Para game developers",
      title: "HUDs que cabem em qualquer resolução",
      description:
        "Presets de 1280×720 a 3840×2160, overlay de safe area, escala de UI e exportação de sprites com 9-slice.",
      bullets: [
        "Presets de resolução por plataforma",
        "Safe area e âncoras visuais",
        "Atlas JSON com pivô e 9-slice",
        "Templates de HUD e menu prontos",
      ],
      cta: "Ver templates de jogo",
    },
    web: {
      eyebrow: "Para produtos digitais",
      title: "Do frame ao HTML sem redesenhar",
      description:
        "Auto-layout e componentes geram um HTML autocontido ou classes Tailwind com as medidas e cores já resolvidas.",
      bullets: [
        "Breakpoints de desktop, tablet e mobile",
        "Componentes com overrides de conteúdo",
        "Exportação HTML+CSS e Tailwind",
        "Tokens exportados como CSS variables",
      ],
      cta: "Ver templates web",
    },
    templatesSection: {
      eyebrow: "Pontos de partida",
      title: "Templates para jogos e sites",
      subtitle: "Abra, edite e exporte. Todos são feitos de frames, textos e auto-layout comuns.",
    },
    templates: {
      "game-hud": { name: "HUD de jogo", description: "Painel do jogador, minimapa, hotbar e barras em 1080p." },
      "game-menu": { name: "Menu de jogo", description: "Menu principal com arte de fundo e botões empilhados." },
      "web-landing": { name: "Landing page", description: "Hero, navegação e cards de recursos para um produto." },
      dashboard: { name: "Dashboard", description: "Sidebar, métricas, gráfico e tabela para um painel web." },
      "mobile-app": { name: "App mobile", description: "Tela de 390×844 com cartões, ações e tab bar." },
    },
    downloadsSection: {
      eyebrow: "Instale e comece",
      title: "Baixe o Eligma",
      subtitle: "Instalador nativo, sem conta e sem telemetria. O app funciona offline depois de instalado.",
      button: "Baixar instalador",
      note: "Também disponível como build portátil nos releases do GitHub.",
    },
    platforms: { windows: "Windows 10/11", linux: "Linux", macos: "macOS" },
    docsSection: {
      eyebrow: "Documentação",
      title: "Aprenda o fluxo",
      subtitle: "Guias curtos para sair do zero e chegar ao arquivo final.",
      empty: "Escolha uma página ao lado.",
    },
    updatesSection: {
      eyebrow: "Changelog",
      title: "O que mudou",
      subtitle: "Notas de versão do Eligma, do primeiro frame ao primeiro release.",
    },
    aboutSection: {
      eyebrow: "Sobre",
      title: "Um editor que respeita o seu computador",
      body: [
        "O Eligma nasceu como um irmão do EliasNote: mesmo visual sóbrio, mesma obsessão por dados locais e uma pergunta simples — por que desenhar uma interface de jogo em uma ferramenta feita para outra coisa?",
        "Ele é construído com Tauri 2, React, TypeScript e IndexedDB. Os projetos são arquivos .eligma que você pode copiar, versionar e abrir em qualquer máquina.",
      ],
      stack: "Tauri 2 · Rust · React 18 · TypeScript · Tailwind · Radix · Zustand · IndexedDB",
    },
    contactSection: {
      eyebrow: "Contato",
      title: "Encontrou um bug ou tem uma ideia?",
      body: "Abra uma issue no GitHub com o arquivo .eligma ou um print. O projeto é aberto e local-first por princípio.",
      issues: "Ver issues",
      newIssue: "Nova issue",
    },
    footer: {
      tagline: "Interfaces para jogos e web, feitas no seu computador.",
      product: "Produto",
      resources: "Recursos",
      project: "Projeto",
      license: "Licença",
      made: "Feito com Tauri, React e muita vontade de desenhar.",
    },
    free: "Grátis",
    version: "Versão",
    download: "Download",
    backHome: "Voltar ao início",
  },
  en: {
    language: "Language",
    nav: {
      principal: "Home",
      funcionalidades: "Features",
      templates: "Templates",
      downloads: "Downloads",
      documentacao: "Docs",
      sobre: "About",
      contato: "Contact",
    },
    hero: {
      badge: "Local-first editor · v0.1",
      titleA: "Draw the interface.",
      titleB: "Export it to the game or the web.",
      subtitle:
        "Frames, auto-layout, components and tokens in an offline editor. Generate PNG, SVG, HTML and 9-slice atlases without leaving the app.",
      primary: "Download free",
      secondary: "See templates",
      note: "Windows, Linux and macOS · no sign-up · your files stay on your computer",
    },
    stats: ["export formats", "languages", "accounts required", "offline"],
    preview: {
      label: "Editor preview",
      game: "Game HUD",
      web: "Landing page",
      mobile: "Mobile app",
      layers: "Layers",
      canvas: "Canvas",
      inspector: "Inspector",
      export: "Export",
    },
    featuresSection: {
      eyebrow: "Made for real prototyping",
      title: "From empty frame to final file",
      subtitle:
        "Eligma combines the visual flow of an interface editor with the output games and websites actually need.",
    },
    features: {
      frames: { title: "Frames and pages", description: "Artboards for every screen, from 720p to 4K and web breakpoints." },
      autolayout: { title: "Auto-layout", description: "Horizontal and vertical stacks with gap, padding, hug and fill that adapt." },
      components: { title: "Components", description: "Turn a frame into a symbol and reuse it with per-instance overrides." },
      tokens: { title: "Tokens and styles", description: "Shared colors, type and effects keep the product consistent." },
      game: { title: "Game UI", description: "Safe areas, HUDs, 9-slice and scale for 1080p, QHD, 4K and mobile." },
      export: { title: "Real export", description: "PNG at 1×–4×, SVG, HTML+CSS, Tailwind, JSON and atlas with pivot and 9-slice." },
      prototype: { title: "Prototypes", description: "Link frames with hotspots and present the flow full screen." },
      offline: { title: "100% offline", description: "IndexedDB autosave, .eligma files and local backups. No cloud." },
      templates: { title: "Templates", description: "Start with editable HUDs, menus, dashboards, landing pages and mobile apps." },
    },
    game: {
      eyebrow: "For game developers",
      title: "HUDs that fit any resolution",
      description:
        "Presets from 1280×720 to 3840×2160, safe-area overlay, UI scale and sprite export with 9-slice.",
      bullets: [
        "Resolution presets per platform",
        "Safe area and visual anchors",
        "Atlas JSON with pivot and 9-slice",
        "Ready-made HUD and menu templates",
      ],
      cta: "See game templates",
    },
    web: {
      eyebrow: "For digital products",
      title: "From frame to HTML without redrawing",
      description:
        "Auto-layout and components generate a self-contained HTML file or Tailwind classes with measurements and colors already resolved.",
      bullets: [
        "Desktop, tablet and mobile breakpoints",
        "Components with content overrides",
        "HTML+CSS and Tailwind export",
        "Tokens exported as CSS variables",
      ],
      cta: "See web templates",
    },
    templatesSection: {
      eyebrow: "Starting points",
      title: "Templates for games and sites",
      subtitle: "Open, edit and export. Every template is made of common frames, text and auto-layout.",
    },
    templates: {
      "game-hud": { name: "Game HUD", description: "Player panel, minimap, hotbar and bars at 1080p." },
      "game-menu": { name: "Game menu", description: "Main menu with background art and stacked buttons." },
      "web-landing": { name: "Landing page", description: "Hero, navigation and feature cards for a product." },
      dashboard: { name: "Dashboard", description: "Sidebar, metrics, chart and table for a web panel." },
      "mobile-app": { name: "Mobile app", description: "390×844 screen with cards, actions and a tab bar." },
    },
    downloadsSection: {
      eyebrow: "Install and start",
      title: "Download Eligma",
      subtitle: "Native installer, no account and no telemetry. The app works offline after installation.",
      button: "Download installer",
      note: "Also available as a portable build on GitHub releases.",
    },
    platforms: { windows: "Windows 10/11", linux: "Linux", macos: "macOS" },
    docsSection: {
      eyebrow: "Documentation",
      title: "Learn the flow",
      subtitle: "Short guides to go from zero to the final file.",
      empty: "Choose a page on the left.",
    },
    updatesSection: {
      eyebrow: "Changelog",
      title: "What changed",
      subtitle: "Release notes for Eligma, from the first frame to the first release.",
    },
    aboutSection: {
      eyebrow: "About",
      title: "An editor that respects your computer",
      body: [
        "Eligma was born as a sibling of EliasNote: the same sober visual language, the same obsession with local data and a simple question — why design a game interface in a tool made for something else?",
        "It is built with Tauri 2, React, TypeScript and IndexedDB. Projects are .eligma files you can copy, version and open on any machine.",
      ],
      stack: "Tauri 2 · Rust · React 18 · TypeScript · Tailwind · Radix · Zustand · IndexedDB",
    },
    contactSection: {
      eyebrow: "Contact",
      title: "Found a bug or have an idea?",
      body: "Open an issue on GitHub with the .eligma file or a screenshot. The project is open and local-first by design.",
      issues: "View issues",
      newIssue: "New issue",
    },
    footer: {
      tagline: "Interfaces for games and the web, made on your computer.",
      product: "Product",
      resources: "Resources",
      project: "Project",
      license: "License",
      made: "Built with Tauri, React and a lot of love for drawing.",
    },
    free: "Free",
    version: "Version",
    download: "Download",
    backHome: "Back to home",
  },
  es: {
    language: "Idioma",
    nav: {
      principal: "Inicio",
      funcionalidades: "Recursos",
      templates: "Plantillas",
      downloads: "Descargas",
      documentacao: "Documentación",
      sobre: "Acerca",
      contato: "Contacto",
    },
    hero: {
      badge: "Editor local-first · v0.1",
      titleA: "Dibuja la interfaz.",
      titleB: "Exporta al juego o a la web.",
      subtitle:
        "Frames, auto-layout, componentes y tokens en un editor offline. Genera PNG, SVG, HTML y atlas 9-slice sin salir de la app.",
      primary: "Descargar gratis",
      secondary: "Ver plantillas",
      note: "Windows, Linux y macOS · sin registro · tus archivos quedan en tu computadora",
    },
    stats: ["formatos de exportación", "idiomas", "cuentas necesarias", "offline"],
    preview: {
      label: "Vista del editor",
      game: "HUD de juego",
      web: "Landing page",
      mobile: "App móvil",
      layers: "Capas",
      canvas: "Canvas",
      inspector: "Inspector",
      export: "Exportar",
    },
    featuresSection: {
      eyebrow: "Hecho para prototipar de verdad",
      title: "Del frame vacío al archivo final",
      subtitle:
        "Eligma combina el flujo visual de un editor de interfaces con la salida que los juegos y sitios necesitan.",
    },
    features: {
      frames: { title: "Frames y páginas", description: "Artboards para cada pantalla, de 720p a 4K y breakpoints web." },
      autolayout: { title: "Auto-layout", description: "Pilas horizontales y verticales con gap, padding, hug y fill." },
      components: { title: "Componentes", description: "Convierte un frame en símbolo y reutilízalo con overrides." },
      tokens: { title: "Tokens y estilos", description: "Colores, tipografía y efectos compartidos para mantener la consistencia." },
      game: { title: "Game UI", description: "Safe areas, HUDs, 9-slice y escala para 1080p, QHD, 4K y móvil." },
      export: { title: "Exportación real", description: "PNG 1×–4×, SVG, HTML+CSS, Tailwind, JSON y atlas con pivote y 9-slice." },
      prototype: { title: "Prototipos", description: "Conecta frames con hotspots y presenta el flujo a pantalla completa." },
      offline: { title: "100% offline", description: "Autosave en IndexedDB, archivos .eligma y backups locales." },
      templates: { title: "Plantillas", description: "Empieza con HUDs, menús, dashboards, landing pages y apps móviles." },
    },
    game: {
      eyebrow: "Para game developers",
      title: "HUDs que caben en cualquier resolución",
      description:
        "Presets de 1280×720 a 3840×2160, overlay de safe area, escala de UI y exportación de sprites con 9-slice.",
      bullets: [
        "Presets de resolución por plataforma",
        "Safe area y anclas visuales",
        "Atlas JSON con pivote y 9-slice",
        "Plantillas de HUD y menú listas",
      ],
      cta: "Ver plantillas de juego",
    },
    web: {
      eyebrow: "Para productos digitales",
      title: "Del frame al HTML sin redibujar",
      description:
        "Auto-layout y componentes generan un HTML autocontenido o clases Tailwind con medidas y colores ya resueltos.",
      bullets: [
        "Breakpoints de escritorio, tablet y móvil",
        "Componentes con overrides de contenido",
        "Exportación HTML+CSS y Tailwind",
        "Tokens exportados como CSS variables",
      ],
      cta: "Ver plantillas web",
    },
    templatesSection: {
      eyebrow: "Puntos de partida",
      title: "Plantillas para juegos y sitios",
      subtitle: "Abre, edita y exporta. Todas usan frames, textos y auto-layout comunes.",
    },
    templates: {
      "game-hud": { name: "HUD de juego", description: "Panel del jugador, minimapa, hotbar y barras en 1080p." },
      "game-menu": { name: "Menú de juego", description: "Menú principal con arte de fondo y botones apilados." },
      "web-landing": { name: "Landing page", description: "Hero, navegación y tarjetas de recursos para un producto." },
      dashboard: { name: "Dashboard", description: "Sidebar, métricas, gráfico y tabla para un panel web." },
      "mobile-app": { name: "App móvil", description: "Pantalla de 390×844 con tarjetas, acciones y tab bar." },
    },
    downloadsSection: {
      eyebrow: "Instala y empieza",
      title: "Descarga Eligma",
      subtitle: "Instalador nativo, sin cuenta ni telemetría. La app funciona offline después de instalar.",
      button: "Descargar instalador",
      note: "También disponible como build portátil en los releases de GitHub.",
    },
    platforms: { windows: "Windows 10/11", linux: "Linux", macos: "macOS" },
    docsSection: {
      eyebrow: "Documentación",
      title: "Aprende el flujo",
      subtitle: "Guías cortas para ir de cero al archivo final.",
      empty: "Elige una página a la izquierda.",
    },
    updatesSection: {
      eyebrow: "Changelog",
      title: "Qué cambió",
      subtitle: "Notas de versión de Eligma, del primer frame al primer release.",
    },
    aboutSection: {
      eyebrow: "Acerca",
      title: "Un editor que respeta tu computadora",
      body: [
        "Eligma nació como hermano de EliasNote: el mismo lenguaje visual sobrio, la misma obsesión por los datos locales y una pregunta simple: ¿por qué diseñar una interfaz de juego en una herramienta hecha para otra cosa?",
        "Está construido con Tauri 2, React, TypeScript e IndexedDB. Los proyectos son archivos .eligma que puedes copiar, versionar y abrir en cualquier máquina.",
      ],
      stack: "Tauri 2 · Rust · React 18 · TypeScript · Tailwind · Radix · Zustand · IndexedDB",
    },
    contactSection: {
      eyebrow: "Contacto",
      title: "¿Encontraste un bug o tienes una idea?",
      body: "Abre un issue en GitHub con el archivo .eligma o una captura. El proyecto es abierto y local-first por principio.",
      issues: "Ver issues",
      newIssue: "Nuevo issue",
    },
    footer: {
      tagline: "Interfaces para juegos y web, hechas en tu computadora.",
      product: "Producto",
      resources: "Recursos",
      project: "Proyecto",
      license: "Licencia",
      made: "Hecho con Tauri, React y muchas ganas de dibujar.",
    },
    free: "Gratis",
    version: "Versión",
    download: "Descargar",
    backHome: "Volver al inicio",
  },
  zh: {
    language: "语言",
    nav: {
      principal: "首页",
      funcionalidades: "功能",
      templates: "模板",
      downloads: "下载",
      documentacao: "文档",
      sobre: "关于",
      contato: "联系",
    },
    hero: {
      badge: "本地优先编辑器 · v0.1",
      titleA: "绘制界面。",
      titleB: "导出到游戏或网页。",
      subtitle: "离线编辑器中的框架、自动布局、组件和令牌。无需离开应用即可生成 PNG、SVG、HTML 和 9-slice 图集。",
      primary: "免费下载",
      secondary: "查看模板",
      note: "Windows、Linux 和 macOS · 无需注册 · 文件保存在你的电脑上",
    },
    stats: ["种导出格式", "种语言", "个必需账号", "离线"],
    preview: {
      label: "编辑器预览",
      game: "游戏 HUD",
      web: "落地页",
      mobile: "移动应用",
      layers: "图层",
      canvas: "画布",
      inspector: "属性",
      export: "导出",
    },
    featuresSection: {
      eyebrow: "为真正的原型设计而生",
      title: "从空白框架到最终文件",
      subtitle: "Eligma 结合了界面编辑器的视觉流程与游戏和网站真正需要的输出。",
    },
    features: {
      frames: { title: "框架与页面", description: "为每个屏幕创建画板，支持 720p 到 4K 和网页断点。" },
      autolayout: { title: "自动布局", description: "水平与垂直堆叠，支持 gap、padding、hug 和 fill。" },
      components: { title: "组件", description: "将框架变为符号，并通过实例覆盖重复使用。" },
      tokens: { title: "令牌与样式", description: "共享颜色、字体和效果，保持产品一致。" },
      game: { title: "游戏 UI", description: "安全区、HUD、9-slice 以及 1080p、QHD、4K 和移动端缩放。" },
      export: { title: "真实导出", description: "PNG 1×–4×、SVG、HTML+CSS、Tailwind、JSON 和带轴心与 9-slice 的图集。" },
      prototype: { title: "原型", description: "用热点连接框架，并全屏展示流程。" },
      offline: { title: "100% 离线", description: "IndexedDB 自动保存、.eligma 文件和本地备份。" },
      templates: { title: "模板", description: "从可编辑的 HUD、菜单、仪表盘、落地页和移动应用开始。" },
    },
    game: {
      eyebrow: "面向游戏开发者",
      title: "适配任何分辨率的 HUD",
      description: "1280×720 到 3840×2160 预设、安全区叠加、UI 缩放和 9-slice 精灵导出。",
      bullets: ["各平台分辨率预设", "安全区与视觉锚点", "带轴心和 9-slice 的 JSON 图集", "现成的 HUD 和菜单模板"],
      cta: "查看游戏模板",
    },
    web: {
      eyebrow: "面向数字产品",
      title: "从框架到 HTML，无需重绘",
      description: "自动布局和组件可生成自包含 HTML 或 Tailwind 类，尺寸和颜色已经解析。",
      bullets: ["桌面、平板和移动断点", "带内容覆盖的组件", "HTML+CSS 和 Tailwind 导出", "令牌导出为 CSS 变量"],
      cta: "查看网页模板",
    },
    templatesSection: {
      eyebrow: "起点",
      title: "游戏和网站模板",
      subtitle: "打开、编辑并导出。所有模板都由常见的框架、文本和自动布局组成。",
    },
    templates: {
      "game-hud": { name: "游戏 HUD", description: "1080p 的玩家面板、小地图、快捷栏和状态条。" },
      "game-menu": { name: "游戏菜单", description: "带背景艺术和堆叠按钮的主菜单。" },
      "web-landing": { name: "落地页", description: "产品的 Hero、导航和功能卡片。" },
      dashboard: { name: "仪表盘", description: "网页面板的侧边栏、指标、图表和表格。" },
      "mobile-app": { name: "移动应用", description: "390×844 的卡片、操作和标签栏界面。" },
    },
    downloadsSection: {
      eyebrow: "安装并开始",
      title: "下载 Eligma",
      subtitle: "原生安装程序，无账号、无遥测。安装后可离线使用。",
      button: "下载安装程序",
      note: "GitHub releases 中也提供便携版。",
    },
    platforms: { windows: "Windows 10/11", linux: "Linux", macos: "macOS" },
    docsSection: {
      eyebrow: "文档",
      title: "学习流程",
      subtitle: "从零到最终文件的简短指南。",
      empty: "在左侧选择页面。",
    },
    updatesSection: {
      eyebrow: "更新日志",
      title: "变更内容",
      subtitle: "Eligma 的版本说明，从第一个框架到首次发布。",
    },
    aboutSection: {
      eyebrow: "关于",
      title: "尊重你电脑的编辑器",
      body: [
        "Eligma 诞生于 EliasNote 的兄弟项目：相同的克制视觉语言、对本地数据的执着，以及一个简单的问题——为什么要在为其他用途设计的工具里绘制游戏界面？",
        "它使用 Tauri 2、React、TypeScript 和 IndexedDB 构建。项目是 .eligma 文件，可复制、版本化并在任何机器上打开。",
      ],
      stack: "Tauri 2 · Rust · React 18 · TypeScript · Tailwind · Radix · Zustand · IndexedDB",
    },
    contactSection: {
      eyebrow: "联系",
      title: "发现 bug 或有想法？",
      body: "在 GitHub 上提交 issue，附上 .eligma 文件或截图。项目是开放且本地优先的。",
      issues: "查看 issues",
      newIssue: "新建 issue",
    },
    footer: {
      tagline: "在你的电脑上制作游戏和网页界面。",
      product: "产品",
      resources: "资源",
      project: "项目",
      license: "许可证",
      made: "使用 Tauri、React 和对绘图的热爱构建。",
    },
    free: "免费",
    version: "版本",
    download: "下载",
    backHome: "返回首页",
  },
};

export function parseHash(hash: string): { tab: TabId; doc: string | null } {
  const raw = hash.replace(/^#\/?/, "").split("?")[0];
  const [tabId, docId] = raw.split(/[/#]/);
  if (tabId === "documentacao" && docId) return { tab: "documentacao", doc: docId };
  const tab = NAV_TABS.find((id) => id === tabId);
  return { tab: tab ?? "principal", doc: null };
}

export function tabHref(tab: TabId): string {
  return tab === "principal" ? "#principal" : `#${tab}`;
}
