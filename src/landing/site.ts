import type { FeatureId, PlatformId, TemplateId } from "./data";

export type Locale = "pt" | "en" | "es" | "zh";

export const LOCALES: { id: Locale; label: string; short: string }[] = [
  { id: "pt", label: "Português", short: "PT" },
  { id: "en", label: "English", short: "EN" },
  { id: "es", label: "Español", short: "ES" },
  { id: "zh", label: "中文", short: "ZH" },
];

export type TabId =
  | "principal"
  | "funcionalidades"
  | "templates"
  | "downloads"
  | "atualizacoes"
  | "documentacao"
  | "sobre"
  | "contato";

export const NAV_TABS: TabId[] = [
  "principal",
  "funcionalidades",
  "templates",
  "downloads",
  "atualizacoes",
  "documentacao",
  "sobre",
  "contato",
];

export interface FeatureCopy {
  title: string;
  description: string;
}

export interface SiteCopy {
  language: string;
  menu: string;
  theme: string;
  navLabel: string;
  brandTagline: string;
  beta: { tag: string; message: string; link: string };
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
    layerNames: string[];
    webNav: string[];
    webTitle: string;
    webSubtitle: string;
    webCta: string;
    webSecondary: string;
  };
  featuresSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    formatsTitle: string;
    formatsNote: string;
    formats: { name: string; description: string }[];
  };
  features: Record<FeatureId, FeatureCopy>;
  game: { eyebrow: string; title: string; description: string; bullets: string[]; cta: string };
  web: { eyebrow: string; title: string; description: string; bullets: string[]; cta: string };
  templatesSection: { eyebrow: string; title: string; subtitle: string; note: string; modeGame: string; modeWeb: string };
  templates: Record<TemplateId, { name: string; description: string }>;
  downloadsSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    button: string;
    note: string;
    after: string;
    badges: string[];
    steps: { title: string; body: string }[];
    versionLabel: string;
    openSource: string;
    allReleases: string;
    notice: { title: string; bullets: string[] };
    platformCopy: Record<PlatformId, { subtitle: string; description: string }>;
    unsigned: { title: string; body: string };
    requirements: { title: string; items: string[] };
  };
  platforms: Record<PlatformId, string>;
  docsSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    englishOnly: string;
    search: string;
    count: string;
    empty: string;
    sections: string;
    minutes: string;
    backIndex: string;
    clear: string;
  };
  updatesSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    latest: string;
    next: string;
    roadmap: string;
    roadmapNote: string;
    releases: string;
    history: string;
  };
  aboutSection: {
    eyebrow: string;
    title: string;
    subtitle: string;
    body: string[];
    stack: string;
    summary: string;
    rows: { model: string; platforms: string; license: string; version: string };
    modelValue: string;
    repository: string;
    principles: { eyebrow: string; title: string; subtitle: string };
    points: { title: string; body: string }[];
  };
  contactSection: {
    eyebrow: string;
    title: string;
    body: string;
    issues: string;
    newIssue: string;
    issuesBody: string;
    newIssueBody: string;
    note: string;
    actions: { title: string; body: string; cta: string; target: "issues" | "releases" | "docs" }[];
    privacy: { title: string; body: string };
    form: {
      title: string;
      subtitle: string;
      name: string;
      email: string;
      subject: string;
      kind: string;
      message: string;
      namePlaceholder: string;
      emailPlaceholder: string;
      subjectPlaceholder: string;
      messagePlaceholder: string;
      counter: string;
      submit: string;
      note: string;
      kinds: { bug: string; idea: string; docs: string };
    };
  };
  footer: { tagline: string; product: string; resources: string; project: string; license: string; made: string };
  free: string;
  version: string;
  download: string;
  backHome: string;
}

export const SITE: Record<Locale, SiteCopy> = {
  pt: {
    language: "Idioma",
    menu: "Menu",
    theme: "Alternar tema",
    navLabel: "Seções do site",
    brandTagline: "Editor local-first",
    beta: {
      tag: "Beta",
      message: "O Eligma está em desenvolvimento: recursos, atalhos e o formato de dados ainda podem mudar entre versões.",
      link: "Ver atualizações",
    },
    nav: {
      principal: "Início",
      funcionalidades: "Recursos",
      templates: "Templates",
      downloads: "Downloads",
      atualizacoes: "Atualizações",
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
      layerNames: ["HUD", "Barra superior", "Vida", "Minimapa", "Hotbar", "Botão"],
      webNav: ["Produto", "Templates", "Docs", "Baixar"],
      webTitle: "Desenhe a interface. Exporte para o jogo.",
      webSubtitle: "Frames, auto-layout, componentes e tokens em um editor offline.",
      webCta: "Baixar grátis",
      webSecondary: "Ver templates",
    },
    featuresSection: {
      eyebrow: "Feito para prototipar de verdade",
      title: "Do frame vazio ao arquivo final",
      subtitle:
        "O Eligma combina o fluxo visual de um editor de interfaces com a saída que jogos e sites precisam.",
      formatsTitle: "Formatos de saída",
      formatsNote: "1 clique · tudo local",
      formats: [
        { name: "PNG", description: "1× · 2× · 3× · 4× · fundo transparente" },
        { name: "SVG", description: "Vetor com gradientes, textos e imagens" },
        { name: "HTML + CSS", description: "Página autônoma, posições resolvidas" },
        { name: "Tailwind", description: "Classes utilitárias + CDN" },
        { name: "Atlas JSON", description: "Sprites, pivô central e 9-slice" },
        { name: "Projeto JSON", description: "Documento .eligma completo" },
      ],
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
      note: "Os templates abrem no Eligma. Baixe o app para editar e exportar.",
      modeGame: "Jogo",
      modeWeb: "Web",
    },
    templates: {
      "game-hud": { name: "HUD de jogo", description: "Painel do jogador, minimapa, hotbar e barras em 1080p." },
      "game-menu": { name: "Menu de jogo", description: "Menu principal com arte de fundo e botões empilhados." },
      "web-landing": { name: "Landing page", description: "Hero, navegação e cards de recursos para um produto." },
      dashboard: { name: "Dashboard", description: "Sidebar, métricas, gráfico e tabela para um painel web." },
      "mobile-app": { name: "App mobile", description: "Tela de 390×844 com cartões, ações e tab bar." },
    },
    downloadsSection: {
      eyebrow: "Downloads",
      title: "Baixe uma vez. Funcione para sempre.",
      subtitle:
        "Instaladores publicados no GitHub. Nenhum cadastro, nenhuma licença para ativar: baixe, instale e comece a desenhar.",
      button: "Baixar instalador",
      note: "Também disponível como build portátil nos releases do GitHub.",
      after: "Depois de instalar",
      badges: ["sem conta", "sem telemetria", "projetos .eligma"],
      steps: [
        { title: "Abra o Eligma", body: "O autosave começa vazio ou restaura o último projeto." },
        { title: "Escolha um template", body: "HUD, menu, landing, dashboard ou app mobile." },
        { title: "Exporte", body: "PNG, SVG, HTML, Tailwind ou atlas 9-slice." },
      ],
      versionLabel: "Versão",
      openSource: "Grátis · código aberto",
      allReleases: "Todas as releases",
      notice: {
        title: "Versão em desenvolvimento",
        bullets: [
          "Faça backups antes de atualizar: existe autosave local, mas exportar o .eligma é a garantia.",
          "Recursos podem mudar ou ser reorganizados sem aviso prévio.",
          "Encontrou um problema? Abra uma issue com os passos para reproduzir.",
        ],
      },
      platformCopy: {
        windows: {
          subtitle: "Windows 10/11 · WebView2",
          description: "Instalador NSIS com atalhos e desinstalador. Build portátil também disponível.",
        },
        linux: {
          subtitle: "Distribuições com WebKitGTK 4.1",
          description: "AppImage portátil e pacote Debian para instalação no sistema.",
        },
        macos: {
          subtitle: "macOS 11+ · universal (Intel e Apple Silicon)",
          description: "Um único DMG universal para as duas arquiteturas.",
        },
      },
      unsigned: {
        title: "Instaladores não assinados",
        body: "Os pacotes são gerados pelo workflow de release e não têm assinatura de código. No Windows, use “Mais informações → Executar assim mesmo”. No macOS, libere o app em Ajustes → Privacidade e Segurança.",
      },
      requirements: {
        title: "Requisitos",
        items: [
          "Windows 10/11 com WebView2 atualizado",
          "Linux com WebKitGTK 4.1 e dependências de sistema",
          "macOS 11 ou superior · 8 GB de RAM recomendados",
        ],
      },
    },
    platforms: { windows: "Windows 10/11", linux: "Linux", macos: "macOS" },
    docsSection: {
      eyebrow: "Documentação",
      title: "A documentação inteira, dentro do site.",
      subtitle:
        "Guias curtos para cada etapa: primeiros passos, auto-layout, componentes, exportação e atalhos — no mesmo visual do app.",
      englishOnly: "A documentação permanece em inglês neste idioma. A interface do site está traduzida.",
      search: "Filtrar por assunto ou termo técnico",
      count: "{shown} de {total} páginas",
      empty: "Nenhuma página encontrada. Tente outro termo.",
      sections: "seções",
      minutes: "min",
      backIndex: "Todas as páginas",
      clear: "Limpar busca",
    },
    updatesSection: {
      eyebrow: "Changelog",
      title: "O que mudou",
      subtitle: "Notas de versão do Eligma, do primeiro frame ao próximo release.",
      latest: "Versão atual",
      next: "Em desenvolvimento",
      roadmap: "Próximos passos",
      roadmapNote: "O roadmap acompanha as issues abertas no GitHub.",
      releases: "Ver todos os releases",
      history: "Histórico",
    },
    aboutSection: {
      eyebrow: "Sobre",
      title: "Um editor que respeita o seu computador",
      subtitle: "A história, as decisões técnicas e o que o Eligma faz — e não faz.",
      body: [
        "O Eligma nasceu como um irmão do EliasNote: mesmo visual sóbrio, mesma obsessão por dados locais e uma pergunta simples — por que desenhar uma interface de jogo em uma ferramenta feita para outra coisa?",
        "Ele é construído com Tauri 2, React, TypeScript e IndexedDB. Os projetos são arquivos .eligma que você pode copiar, versionar e abrir em qualquer máquina.",
      ],
      stack: "Tauri 2 · Rust · React 18 · TypeScript · Tailwind · Radix · Zustand · IndexedDB",
      summary: "Em resumo",
      rows: { model: "Modelo", platforms: "Plataformas", license: "Licença", version: "Versão atual" },
      modelValue: "Local-first · 100% offline",
      repository: "Repositório",
      principles: {
        eyebrow: "Princípios",
        title: "Quatro decisões que definem o app.",
        subtitle: "Elas aparecem na arquitetura, na interface e nos limites do produto.",
      },
      points: [
        {
          title: "O arquivo é seu",
          body: "Projetos .eligma e autosave local. Sem conta, servidor de projetos ou nuvem no caminho.",
        },
        {
          title: "Offline por padrão",
          body: "O app abre e funciona sem internet. Links externos abrem no navegador, nunca dentro do editor.",
        },
        {
          title: "Feito para desenhar",
          body: "Atalhos e canvas inspirados em editores visuais, com presets de game UI e breakpoints web.",
        },
        {
          title: "Aberto de ponta a ponta",
          body: "Código e issues no GitHub; releases geradas por workflow público com typecheck, testes e build.",
        },
      ],
    },
    contactSection: {
      eyebrow: "Contato",
      title: "Fale direto com o projeto.",
      body: "Sem central de atendimento e sem formulário em servidor: a mensagem vira uma issue pré-preenchida no repositório oficial. Você revisa e decide publicar.",
      issues: "Ver issues",
      newIssue: "Nova issue",
      issuesBody: "Bugs, ideias e pedidos de recurso.",
      newIssueBody: "Anexe um print ou um arquivo .eligma.",
      note: "O Eligma é um projeto aberto e local-first. Não há conta, servidor de projetos ou analytics. Se você quer contribuir com traduções, templates ou o editor, abra uma issue.",
      actions: [
        {
          title: "Bugs e sugestões",
          body: "Descreva o problema com passos para reproduzir ou proponha uma funcionalidade nova.",
          cta: "Abrir issues",
          target: "issues",
        },
        {
          title: "Downloads e versões",
          body: "Instaladores e notas de cada release publicada para Windows, Linux e macOS.",
          cta: "Ver releases",
          target: "releases",
        },
        {
          title: "Documentação",
          body: "Primeiros passos, auto-layout, componentes, exportação e atalhos.",
          cta: "Ler a documentação",
          target: "docs",
        },
      ],
      privacy: {
        title: "Nada passa por um servidor",
        body: "O Eligma não tem backend. O único destino possível deste formulário é o GitHub, e nada é enviado até você confirmar a publicação da issue.",
      },
      form: {
        title: "Abrir uma issue",
        subtitle: "O texto abaixo vira o corpo da mensagem no GitHub.",
        name: "Nome",
        email: "E-mail",
        subject: "Assunto",
        kind: "Tipo de mensagem",
        message: "Mensagem",
        namePlaceholder: "Como podemos chamar você",
        emailPlaceholder: "voce@exemplo.com",
        subjectPlaceholder: "Resumo em uma linha",
        messagePlaceholder:
          "Conte o que aconteceu, o que você esperava e como reproduzir. Se for uma sugestão, descreva o caso de uso.",
        counter: "{count} de 4000 caracteres",
        submit: "Abrir issue no GitHub",
        note: "Nada é publicado automaticamente.",
        kinds: { bug: "Bug", idea: "Sugestão de recurso", docs: "Documentação" },
      },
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
    menu: "Menu",
    theme: "Toggle theme",
    navLabel: "Site sections",
    brandTagline: "Local-first editor",
    beta: {
      tag: "Beta",
      message: "Eligma is under development: features, shortcuts and the data format may still change between versions.",
      link: "See updates",
    },
    nav: {
      principal: "Home",
      funcionalidades: "Features",
      templates: "Templates",
      downloads: "Downloads",
      atualizacoes: "Updates",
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
      layerNames: ["HUD", "Top bar", "Health", "Minimap", "Hotbar", "Button"],
      webNav: ["Product", "Templates", "Docs", "Download"],
      webTitle: "Draw the interface. Export it to the game.",
      webSubtitle: "Frames, auto-layout, components and tokens in an offline editor.",
      webCta: "Download free",
      webSecondary: "See templates",
    },
    featuresSection: {
      eyebrow: "Made for real prototyping",
      title: "From empty frame to final file",
      subtitle:
        "Eligma combines the visual flow of an interface editor with the output games and websites actually need.",
      formatsTitle: "Output formats",
      formatsNote: "1 click · all local",
      formats: [
        { name: "PNG", description: "1× · 2× · 3× · 4× · transparent background" },
        { name: "SVG", description: "Vector with gradients, text and images" },
        { name: "HTML + CSS", description: "Standalone page, positions resolved" },
        { name: "Tailwind", description: "Utility classes + CDN" },
        { name: "Atlas JSON", description: "Sprites, centered pivot and 9-slice" },
        { name: "Project JSON", description: "Complete .eligma document" },
      ],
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
      note: "Templates open inside Eligma. Download the app to edit and export.",
      modeGame: "Game",
      modeWeb: "Web",
    },
    templates: {
      "game-hud": { name: "Game HUD", description: "Player panel, minimap, hotbar and bars at 1080p." },
      "game-menu": { name: "Game menu", description: "Main menu with background art and stacked buttons." },
      "web-landing": { name: "Landing page", description: "Hero, navigation and feature cards for a product." },
      dashboard: { name: "Dashboard", description: "Sidebar, metrics, chart and table for a web panel." },
      "mobile-app": { name: "Mobile app", description: "390×844 screen with cards, actions and a tab bar." },
    },
    downloadsSection: {
      eyebrow: "Downloads",
      title: "Download once. Works forever.",
      subtitle: "Installers published on GitHub. No sign-up, no license to activate: download, install and start drawing.",
      button: "Download installer",
      note: "Also available as a portable build on GitHub releases.",
      after: "After installing",
      badges: ["no account", "no telemetry", ".eligma projects"],
      steps: [
        { title: "Open Eligma", body: "Autosave starts empty or restores your last project." },
        { title: "Pick a template", body: "HUD, menu, landing page, dashboard or mobile app." },
        { title: "Export", body: "PNG, SVG, HTML, Tailwind or a 9-slice atlas." },
      ],
      versionLabel: "Version",
      openSource: "Free · open source",
      allReleases: "All releases",
      notice: {
        title: "Version in development",
        bullets: [
          "Back up before updating: autosave is local, but exporting the .eligma file is the real guarantee.",
          "Features may change or be reorganized without notice.",
          "Found a problem? Open an issue with the steps to reproduce.",
        ],
      },
      platformCopy: {
        windows: {
          subtitle: "Windows 10/11 · WebView2",
          description: "NSIS installer with shortcuts and an uninstaller. Portable build also available.",
        },
        linux: {
          subtitle: "Distributions with WebKitGTK 4.1",
          description: "Portable AppImage and a Debian package for system installation.",
        },
        macos: {
          subtitle: "macOS 11+ · universal (Intel and Apple Silicon)",
          description: "A single universal DMG for both architectures.",
        },
      },
      unsigned: {
        title: "Unsigned installers",
        body: "Packages are produced by the release workflow and carry no code signature. On Windows use “More info → Run anyway”. On macOS, allow the app in Settings → Privacy & Security.",
      },
      requirements: {
        title: "Requirements",
        items: [
          "Windows 10/11 with an up-to-date WebView2",
          "Linux with WebKitGTK 4.1 and system dependencies",
          "macOS 11 or newer · 8 GB RAM recommended",
        ],
      },
    },
    platforms: { windows: "Windows 10/11", linux: "Linux", macos: "macOS" },
    docsSection: {
      eyebrow: "Documentation",
      title: "The whole documentation, inside the site.",
      subtitle:
        "Short guides for every step: getting started, auto-layout, components, export and shortcuts — in the same visual language as the app.",
      englishOnly: "Docs stay in English for this language. The site interface is translated.",
      search: "Filter by topic or technical term",
      count: "{shown} of {total} pages",
      empty: "No page found. Try another term.",
      sections: "sections",
      minutes: "min",
      backIndex: "All pages",
      clear: "Clear search",
    },
    updatesSection: {
      eyebrow: "Changelog",
      title: "What changed",
      subtitle: "Release notes for Eligma, from the first frame to the next release.",
      latest: "Current version",
      next: "In progress",
      roadmap: "Next steps",
      roadmapNote: "The roadmap follows the issues opened on GitHub.",
      releases: "See all releases",
      history: "History",
    },
    aboutSection: {
      eyebrow: "About",
      title: "An editor that respects your computer",
      subtitle: "The story, the technical decisions and what Eligma does — and does not do.",
      body: [
        "Eligma was born as a sibling of EliasNote: the same sober visual language, the same obsession with local data and a simple question — why design a game interface in a tool made for something else?",
        "It is built with Tauri 2, React, TypeScript and IndexedDB. Projects are .eligma files you can copy, version and open on any machine.",
      ],
      stack: "Tauri 2 · Rust · React 18 · TypeScript · Tailwind · Radix · Zustand · IndexedDB",
      summary: "In short",
      rows: { model: "Model", platforms: "Platforms", license: "License", version: "Current version" },
      modelValue: "Local-first · 100% offline",
      repository: "Repository",
      principles: {
        eyebrow: "Principles",
        title: "Four decisions that define the app.",
        subtitle: "They show up in the architecture, the interface and the product limits.",
      },
      points: [
        {
          title: "The file is yours",
          body: ".eligma projects and local autosave. No account, project server or cloud in the way.",
        },
        {
          title: "Offline by default",
          body: "The app opens and works without internet. External links open in the browser, never inside the editor.",
        },
        {
          title: "Built for drawing",
          body: "Shortcuts and canvas inspired by visual editors, with game UI presets and web breakpoints.",
        },
        {
          title: "Open end to end",
          body: "Code and issues on GitHub; releases built by a public workflow with typecheck, tests and build.",
        },
      ],
    },
    contactSection: {
      eyebrow: "Contact",
      title: "Talk straight to the project.",
      body: "No support desk and no server-side form: your text becomes a pre-filled issue in the official repository. You review it and decide to publish.",
      issues: "View issues",
      newIssue: "New issue",
      issuesBody: "Bugs, ideas and feature requests.",
      newIssueBody: "Attach a screenshot or a .eligma file.",
      note: "Eligma is an open, local-first project. There is no account, project server or analytics. If you want to help with translations, templates or the editor, open an issue.",
      actions: [
        {
          title: "Bugs and suggestions",
          body: "Describe the problem with steps to reproduce or propose a new feature.",
          cta: "Open issues",
          target: "issues",
        },
        {
          title: "Downloads and versions",
          body: "Installers and notes for every release published for Windows, Linux and macOS.",
          cta: "See releases",
          target: "releases",
        },
        {
          title: "Documentation",
          body: "Getting started, auto-layout, components, export and shortcuts.",
          cta: "Read the docs",
          target: "docs",
        },
      ],
      privacy: {
        title: "Nothing passes through a server",
        body: "Eligma has no backend. The only possible destination for this form is GitHub, and nothing is sent until you confirm publishing the issue.",
      },
      form: {
        title: "Open an issue",
        subtitle: "The text below becomes the message body on GitHub.",
        name: "Name",
        email: "E-mail",
        subject: "Subject",
        kind: "Message type",
        message: "Message",
        namePlaceholder: "How should we call you",
        emailPlaceholder: "you@example.com",
        subjectPlaceholder: "One-line summary",
        messagePlaceholder:
          "Tell us what happened, what you expected and how to reproduce. For a suggestion, describe the use case.",
        counter: "{count} of 4000 characters",
        submit: "Open issue on GitHub",
        note: "Nothing is published automatically.",
        kinds: { bug: "Bug", idea: "Feature request", docs: "Documentation" },
      },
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
    menu: "Menú",
    theme: "Cambiar tema",
    navLabel: "Secciones del sitio",
    brandTagline: "Editor local-first",
    beta: {
      tag: "Beta",
      message: "Eligma está en desarrollo: recursos, atajos y el formato de datos aún pueden cambiar entre versiones.",
      link: "Ver novedades",
    },
    nav: {
      principal: "Inicio",
      funcionalidades: "Recursos",
      templates: "Plantillas",
      downloads: "Descargas",
      atualizacoes: "Novedades",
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
      layerNames: ["HUD", "Barra superior", "Vida", "Minimapa", "Hotbar", "Botón"],
      webNav: ["Producto", "Plantillas", "Docs", "Descargar"],
      webTitle: "Dibuja la interfaz. Exporta al juego.",
      webSubtitle: "Frames, auto-layout, componentes y tokens en un editor offline.",
      webCta: "Descargar gratis",
      webSecondary: "Ver plantillas",
    },
    featuresSection: {
      eyebrow: "Hecho para prototipar de verdad",
      title: "Del frame vacío al archivo final",
      subtitle:
        "Eligma combina el flujo visual de un editor de interfaces con la salida que los juegos y sitios necesitan.",
      formatsTitle: "Formatos de salida",
      formatsNote: "1 clic · todo local",
      formats: [
        { name: "PNG", description: "1× · 2× · 3× · 4× · fondo transparente" },
        { name: "SVG", description: "Vector con degradados, textos e imágenes" },
        { name: "HTML + CSS", description: "Página autónoma, posiciones resueltas" },
        { name: "Tailwind", description: "Clases utilitarias + CDN" },
        { name: "Atlas JSON", description: "Sprites, pivote central y 9-slice" },
        { name: "Proyecto JSON", description: "Documento .eligma completo" },
      ],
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
      note: "Las plantillas se abren en Eligma. Descarga la app para editar y exportar.",
      modeGame: "Juego",
      modeWeb: "Web",
    },
    templates: {
      "game-hud": { name: "HUD de juego", description: "Panel del jugador, minimapa, hotbar y barras en 1080p." },
      "game-menu": { name: "Menú de juego", description: "Menú principal con arte de fondo y botones apilados." },
      "web-landing": { name: "Landing page", description: "Hero, navegación y tarjetas de recursos para un producto." },
      dashboard: { name: "Dashboard", description: "Sidebar, métricas, gráfico y tabla para un panel web." },
      "mobile-app": { name: "App móvil", description: "Pantalla de 390×844 con tarjetas, acciones y tab bar." },
    },
    downloadsSection: {
      eyebrow: "Descargas",
      title: "Descarga una vez. Funciona para siempre.",
      subtitle: "Instaladores publicados en GitHub. Sin registro ni licencia que activar: descarga, instala y empieza a dibujar.",
      button: "Descargar instalador",
      note: "También disponible como build portátil en los releases de GitHub.",
      after: "Después de instalar",
      badges: ["sin cuenta", "sin telemetría", "proyectos .eligma"],
      steps: [
        { title: "Abre Eligma", body: "El autosave empieza vacío o restaura el último proyecto." },
        { title: "Elige una plantilla", body: "HUD, menú, landing page, dashboard o app móvil." },
        { title: "Exporta", body: "PNG, SVG, HTML, Tailwind o atlas 9-slice." },
      ],
      versionLabel: "Versión",
      openSource: "Gratis · código abierto",
      allReleases: "Todas las versiones",
      notice: {
        title: "Versión en desarrollo",
        bullets: [
          "Haz copias antes de actualizar: el autosave es local, pero exportar el .eligma es la garantía.",
          "Los recursos pueden cambiar o reorganizarse sin aviso previo.",
          "¿Encontraste un problema? Abre un issue con los pasos para reproducir.",
        ],
      },
      platformCopy: {
        windows: {
          subtitle: "Windows 10/11 · WebView2",
          description: "Instalador NSIS con accesos directos y desinstalador. Build portátil también disponible.",
        },
        linux: {
          subtitle: "Distribuciones con WebKitGTK 4.1",
          description: "AppImage portátil y paquete Debian para instalar en el sistema.",
        },
        macos: {
          subtitle: "macOS 11+ · universal (Intel y Apple Silicon)",
          description: "Un único DMG universal para ambas arquitecturas.",
        },
      },
      unsigned: {
        title: "Instaladores no firmados",
        body: "Los paquetes se generan en el workflow de release y no tienen firma de código. En Windows, usa «Más información → Ejecutar de todas formas». En macOS, permite la app en Ajustes → Privacidad y seguridad.",
      },
      requirements: {
        title: "Requisitos",
        items: [
          "Windows 10/11 con WebView2 actualizado",
          "Linux con WebKitGTK 4.1 y dependencias del sistema",
          "macOS 11 o superior · 8 GB de RAM recomendados",
        ],
      },
    },
    platforms: { windows: "Windows 10/11", linux: "Linux", macos: "macOS" },
    docsSection: {
      eyebrow: "Documentación",
      title: "Toda la documentación, dentro del sitio.",
      subtitle:
        "Guías cortas para cada etapa: primeros pasos, auto-layout, componentes, exportación y atajos — con el mismo lenguaje visual de la app.",
      englishOnly: "La documentación sigue en inglés para este idioma. La interfaz del sitio está traducida.",
      search: "Filtrar por tema o término técnico",
      count: "{shown} de {total} páginas",
      empty: "No se encontró ninguna página. Prueba otro término.",
      sections: "secciones",
      minutes: "min",
      backIndex: "Todas las páginas",
      clear: "Limpiar búsqueda",
    },
    updatesSection: {
      eyebrow: "Changelog",
      title: "Qué cambió",
      subtitle: "Notas de versión de Eligma, del primer frame al próximo release.",
      latest: "Versión actual",
      next: "En desarrollo",
      roadmap: "Próximos pasos",
      roadmapNote: "El roadmap sigue los issues abiertos en GitHub.",
      releases: "Ver todos los releases",
      history: "Historial",
    },
    aboutSection: {
      eyebrow: "Acerca",
      title: "Un editor que respeta tu computadora",
      subtitle: "La historia, las decisiones técnicas y lo que Eligma hace — y no hace.",
      body: [
        "Eligma nació como hermano de EliasNote: el mismo lenguaje visual sobrio, la misma obsesión por los datos locales y una pregunta simple: ¿por qué diseñar una interfaz de juego en una herramienta hecha para otra cosa?",
        "Está construido con Tauri 2, React, TypeScript e IndexedDB. Los proyectos son archivos .eligma que puedes copiar, versionar y abrir en cualquier máquina.",
      ],
      stack: "Tauri 2 · Rust · React 18 · TypeScript · Tailwind · Radix · Zustand · IndexedDB",
      summary: "En resumen",
      rows: { model: "Modelo", platforms: "Plataformas", license: "Licencia", version: "Versión actual" },
      modelValue: "Local-first · 100% offline",
      repository: "Repositorio",
      principles: {
        eyebrow: "Principios",
        title: "Cuatro decisiones que definen la app.",
        subtitle: "Aparecen en la arquitectura, la interfaz y los límites del producto.",
      },
      points: [
        {
          title: "El archivo es tuyo",
          body: "Proyectos .eligma y autosave local. Sin cuenta, servidor de proyectos ni nube en el camino.",
        },
        {
          title: "Offline por defecto",
          body: "La app abre y funciona sin internet. Los enlaces externos se abren en el navegador, nunca en el editor.",
        },
        {
          title: "Hecho para dibujar",
          body: "Atajos y canvas inspirados en editores visuales, con presets de game UI y breakpoints web.",
        },
        {
          title: "Abierto de punta a punta",
          body: "Código e issues en GitHub; releases generadas por un workflow público con typecheck, tests y build.",
        },
      ],
    },
    contactSection: {
      eyebrow: "Contacto",
      title: "Habla directo con el proyecto.",
      body: "Sin central de atención ni formulario en servidor: el mensaje se convierte en un issue prellenado en el repositorio oficial. Tú lo revisas y decides publicarlo.",
      issues: "Ver issues",
      newIssue: "Nuevo issue",
      issuesBody: "Bugs, ideas y pedidos de funciones.",
      newIssueBody: "Adjunta una captura o un archivo .eligma.",
      note: "Eligma es un proyecto abierto y local-first. No hay cuenta, servidor de proyectos ni analytics. Si quieres contribuir con traducciones, plantillas o el editor, abre un issue.",
      actions: [
        {
          title: "Bugs y sugerencias",
          body: "Describe el problema con pasos para reproducir o propone una funcionalidad nueva.",
          cta: "Abrir issues",
          target: "issues",
        },
        {
          title: "Descargas y versiones",
          body: "Instaladores y notas de cada release publicada para Windows, Linux y macOS.",
          cta: "Ver releases",
          target: "releases",
        },
        {
          title: "Documentación",
          body: "Primeros pasos, auto-layout, componentes, exportación y atajos.",
          cta: "Leer la documentación",
          target: "docs",
        },
      ],
      privacy: {
        title: "Nada pasa por un servidor",
        body: "Eligma no tiene backend. El único destino posible de este formulario es GitHub, y nada se envía hasta que confirmes publicar el issue.",
      },
      form: {
        title: "Abrir un issue",
        subtitle: "El texto de abajo se convierte en el cuerpo del mensaje en GitHub.",
        name: "Nombre",
        email: "Correo",
        subject: "Asunto",
        kind: "Tipo de mensaje",
        message: "Mensaje",
        namePlaceholder: "Cómo podemos llamarte",
        emailPlaceholder: "tu@ejemplo.com",
        subjectPlaceholder: "Resumen en una línea",
        messagePlaceholder:
          "Cuenta qué pasó, qué esperabas y cómo reproducirlo. Si es una sugerencia, describe el caso de uso.",
        counter: "{count} de 4000 caracteres",
        submit: "Abrir issue en GitHub",
        note: "Nada se publica automáticamente.",
        kinds: { bug: "Bug", idea: "Sugerencia de función", docs: "Documentación" },
      },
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
    menu: "菜单",
    theme: "切换主题",
    navLabel: "站点栏目",
    brandTagline: "本地优先编辑器",
    beta: {
      tag: "Beta",
      message: "Eligma 正在开发中：功能、快捷键和数据格式可能随版本变化。",
      link: "查看更新",
    },
    nav: {
      principal: "首页",
      funcionalidades: "功能",
      templates: "模板",
      downloads: "下载",
      atualizacoes: "更新",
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
      layerNames: ["HUD", "顶栏", "生命值", "小地图", "快捷栏", "按钮"],
      webNav: ["产品", "模板", "文档", "下载"],
      webTitle: "绘制界面。导出到游戏。",
      webSubtitle: "离线编辑器中的框架、自动布局、组件和令牌。",
      webCta: "免费下载",
      webSecondary: "查看模板",
    },
    featuresSection: {
      eyebrow: "为真正的原型设计而生",
      title: "从空白框架到最终文件",
      subtitle: "Eligma 结合了界面编辑器的视觉流程与游戏和网站真正需要的输出。",
      formatsTitle: "输出格式",
      formatsNote: "一键 · 全部本地",
      formats: [
        { name: "PNG", description: "1× · 2× · 3× · 4× · 透明背景" },
        { name: "SVG", description: "带渐变、文本和图像的矢量" },
        { name: "HTML + CSS", description: "独立页面，位置已解析" },
        { name: "Tailwind", description: "实用类 + CDN" },
        { name: "Atlas JSON", description: "精灵、中心轴心和 9-slice" },
        { name: "项目 JSON", description: "完整的 .eligma 文档" },
      ],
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
      note: "模板在 Eligma 中打开。下载应用即可编辑并导出。",
      modeGame: "游戏",
      modeWeb: "网页",
    },
    templates: {
      "game-hud": { name: "游戏 HUD", description: "1080p 的玩家面板、小地图、快捷栏和状态条。" },
      "game-menu": { name: "游戏菜单", description: "带背景艺术和堆叠按钮的主菜单。" },
      "web-landing": { name: "落地页", description: "产品的 Hero、导航和功能卡片。" },
      dashboard: { name: "仪表盘", description: "网页面板的侧边栏、指标、图表和表格。" },
      "mobile-app": { name: "移动应用", description: "390×844 的卡片、操作和标签栏界面。" },
    },
    downloadsSection: {
      eyebrow: "下载",
      title: "下载一次，永久可用。",
      subtitle: "安装包发布在 GitHub。无需注册，也没有激活许可：下载、安装，开始绘制。",
      button: "下载安装程序",
      note: "GitHub releases 中也提供便携版。",
      after: "安装之后",
      badges: ["无需账号", "无遥测", ".eligma 项目"],
      steps: [
        { title: "打开 Eligma", body: "自动保存从空白开始，或恢复上一个项目。" },
        { title: "选择一个模板", body: "HUD、菜单、落地页、仪表盘或移动应用。" },
        { title: "导出", body: "PNG、SVG、HTML、Tailwind 或 9-slice 图集。" },
      ],
      versionLabel: "版本",
      openSource: "免费 · 开源",
      allReleases: "全部版本",
      notice: {
        title: "开发中的版本",
        bullets: [
          "更新前请备份：自动保存是本地，但导出 .eligma 文件才是保障。",
          "功能可能在不另行通知的情况下调整或重组。",
          "发现问题？请提交 issue，并附上复现步骤。",
        ],
      },
      platformCopy: {
        windows: {
          subtitle: "Windows 10/11 · WebView2",
          description: "NSIS 安装程序，含快捷方式和卸载程序，也提供便携版。",
        },
        linux: {
          subtitle: "支持 WebKitGTK 4.1 的发行版",
          description: "便携 AppImage 与 Debian 安装包。",
        },
        macos: {
          subtitle: "macOS 11+ · 通用（Intel 与 Apple Silicon）",
          description: "一个通用 DMG 同时支持两种架构。",
        },
      },
      unsigned: {
        title: "未签名的安装包",
        body: "安装包由发布工作流生成，没有代码签名。Windows 请在提示中选择“更多信息 → 仍要运行”；macOS 请在“系统设置 → 隐私与安全性”中允许。",
      },
      requirements: {
        title: "系统要求",
        items: ["Windows 10/11，WebView2 已更新", "Linux 需 WebKitGTK 4.1 及系统依赖", "macOS 11 或更高 · 建议 8 GB 内存"],
      },
    },
    platforms: { windows: "Windows 10/11", linux: "Linux", macos: "macOS" },
    docsSection: {
      eyebrow: "文档",
      title: "完整文档，尽在站内。",
      subtitle: "为每一步准备的简短指南：入门、自动布局、组件、导出和快捷键——与应用相同的视觉语言。",
      englishOnly: "该语言的文档仍为英文，网站界面已翻译。",
      search: "按主题或技术术语筛选",
      count: "共 {total} 页，显示 {shown} 页",
      empty: "没有找到页面，试试其他关键词。",
      sections: "节",
      minutes: "分钟",
      backIndex: "全部页面",
      clear: "清除搜索",
    },
    updatesSection: {
      eyebrow: "更新日志",
      title: "更新记录",
      subtitle: "Eligma 的版本说明，从第一个框架到下一个版本。",
      latest: "当前版本",
      next: "开发中",
      roadmap: "下一步",
      roadmapNote: "路线图会随 GitHub 上的 issue 调整。",
      releases: "查看全部版本",
      history: "历史",
    },
    aboutSection: {
      eyebrow: "关于",
      title: "尊重你电脑的编辑器",
      subtitle: "故事、技术决策，以及 Eligma 做什么——不做什么。",
      body: [
        "Eligma 诞生于 EliasNote 的兄弟项目：相同的克制视觉语言、对本地数据的执着，以及一个简单的问题——为什么要在为其他用途设计的工具里绘制游戏界面？",
        "它使用 Tauri 2、React、TypeScript 和 IndexedDB 构建。项目是 .eligma 文件，可复制、版本化并在任何机器上打开。",
      ],
      stack: "Tauri 2 · Rust · React 18 · TypeScript · Tailwind · Radix · Zustand · IndexedDB",
      summary: "摘要",
      rows: { model: "模式", platforms: "平台", license: "许可证", version: "当前版本" },
      modelValue: "本地优先 · 100% 离线",
      repository: "仓库",
      principles: {
        eyebrow: "原则",
        title: "定义应用的四个决定。",
        subtitle: "它们体现在架构、界面和产品边界中。",
      },
      points: [
        {
          title: "文件属于你",
          body: ".eligma 项目与本地自动保存。没有账号、项目服务器或云端介入。",
        },
        {
          title: "默认离线",
          body: "应用无需联网即可打开和运行，外部链接在浏览器中打开，而不是在编辑器里。",
        },
        {
          title: "为绘图而生",
          body: "快捷键和画布灵感来自视觉编辑器，内置游戏 UI 预设和网页断点。",
        },
        {
          title: "全程开放",
          body: "代码与 issue 在 GitHub；发布由公开工作流完成，包含类型检查、测试和构建。",
        },
      ],
    },
    contactSection: {
      eyebrow: "联系",
      title: "直接与项目对话。",
      body: "没有客服中心，也没有服务器表单：消息会变成官方仓库中预填的 issue。你审核后再决定发布。",
      issues: "查看 issues",
      newIssue: "新建 issue",
      issuesBody: "bug、想法和功能请求。",
      newIssueBody: "附上截图或 .eligma 文件。",
      note: "Eligma 是开放且本地优先的项目：没有账号、项目服务器或分析统计。如果你想贡献翻译、模板或编辑器代码，请提交 issue。",
      actions: [
        {
          title: "bug 与建议",
          body: "描述问题和复现步骤，或提出新的功能想法。",
          cta: "打开 issues",
          target: "issues",
        },
        {
          title: "下载与版本",
          body: "Windows、Linux 和 macOS 的安装包与各版本说明。",
          cta: "查看版本",
          target: "releases",
        },
        {
          title: "文档",
          body: "入门、自动布局、组件、导出和快捷键。",
          cta: "阅读文档",
          target: "docs",
        },
      ],
      privacy: {
        title: "不经过任何服务器",
        body: "Eligma 没有后端。这个表单唯一可能的去处是 GitHub，在你确认发布之前不会发送任何内容。",
      },
      form: {
        title: "提交 issue",
        subtitle: "下面的文字会成为 GitHub 上的消息正文。",
        name: "姓名",
        email: "邮箱",
        subject: "标题",
        kind: "消息类型",
        message: "内容",
        namePlaceholder: "我们该如何称呼你",
        emailPlaceholder: "you@example.com",
        subjectPlaceholder: "一行摘要",
        messagePlaceholder: "告诉我们发生了什么、你期望的结果以及如何复现。如果是建议，请描述使用场景。",
        counter: "{count} / 4000 字符",
        submit: "在 GitHub 上提交 issue",
        note: "不会自动发布任何内容。",
        kinds: { bug: "Bug", idea: "功能建议", docs: "文档" },
      },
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
  if (tabId === "documentacao" && docId) {
    // A antiga página de atualizações dentro da documentação agora é uma aba própria.
    if (docId === "atualizacoes") return { tab: "atualizacoes", doc: null };
    return { tab: "documentacao", doc: docId };
  }
  const tab = NAV_TABS.find((id) => id === tabId);
  return { tab: tab ?? "principal", doc: null };
}

export function tabHref(tab: TabId): string {
  return tab === "principal" ? "#principal" : `#${tab}`;
}
