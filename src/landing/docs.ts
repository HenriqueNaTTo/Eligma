import type { Locale } from "./site";

export interface DocSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface DocPage {
  id: string;
  title: string;
  summary: string;
  sections: DocSection[];
}

const PT: DocPage[] = [
  {
    id: "primeiros-passos",
    title: "Primeiros passos",
    summary: "Crie um projeto, escolha um template e conheça a tela do editor.",
    sections: [
      {
        heading: "Criar um projeto",
        paragraphs: [
          "Ao abrir o Eligma pela primeira vez, você pode começar do zero ou escolher um template na galeria. O documento é salvo automaticamente em IndexedDB, então fechar o app não perde o trabalho.",
          "Use o botão de arquivo na barra superior para criar um projeto novo, abrir um .eligma existente ou salvar uma cópia no disco.",
        ],
      },
      {
        heading: "A tela do editor",
        paragraphs: [
          "A barra superior reúne as ferramentas e o zoom. O painel esquerdo mostra páginas, camadas, imagens, componentes e tokens. O centro é o canvas infinito; o painel direito é o inspector da seleção.",
        ],
        bullets: [
          "P: páginas e camadas são separadas; um projeto pode ter várias páginas.",
          "V: seleciona; Space + arrastar move o canvas; Ctrl+scroll dá zoom.",
          "F: desenha um frame; R, O, L, T e I criam as demais camadas.",
        ],
      },
      {
        heading: "Escolha um template",
        paragraphs: [
          "Na primeira execução, a galeria de templates abre automaticamente. Cada card cria uma página editável com frames, textos e auto-layout. Você pode apagar o que não usar e exportar o restante.",
        ],
      },
    ],
  },
  {
    id: "frames-auto-layout",
    title: "Frames e auto-layout",
    summary: "Telas, presets de resolução, pilhas, hug/fill e constraints.",
    sections: [
      {
        heading: "Frames e páginas",
        paragraphs: [
          "Um frame é a tela exportável: um artboard com largura e altura próprias. Os presets cobrem desktop, tablet, mobile, 720p, 1080p, 1440p, 4K, Steam e mobile landscape.",
          "Para projetos de jogo, ative a safe area no canto inferior esquerdo do canvas para ver a margem segura do HUD.",
        ],
      },
      {
        heading: "Auto-layout",
        paragraphs: [
          "Selecione um frame ou grupo e escolha Horizontal ou Vertical no inspector. O auto-layout posiciona os filhos na ordem das camadas, respeitando gap, padding, alinhamento e quebra de linha.",
          "Os tamanhos fixed, hug e fill controlam como o container e os filhos respondem ao conteúdo. Hug faz o container crescer; fill faz o filho ocupar o espaço disponível.",
        ],
        bullets: [
          "Gap é o espaço entre filhos; padding é a margem interna do container.",
          "Stretch no eixo transversal iguala a largura/altura dos filhos.",
          "Filhos rotacionados não participam de forma confiável do auto-layout.",
        ],
      },
      {
        heading: "Constraints",
        paragraphs: [
          "Quando um frame que não usa auto-layout é redimensionado, as constraints definem se os filhos ficam à esquerda, à direita, centralizados, escalam ou se esticam com o pai.",
        ],
      },
    ],
  },
  {
    id: "componentes-tokens",
    title: "Componentes e tokens",
    summary: "Transforme frames em símbolos, crie instâncias e compartilhe estilos.",
    sections: [
      {
        heading: "Criar um componente",
        paragraphs: [
          "Selecione um frame e use Inspector → Componente → Criar componente, ou o painel Componentes. O frame principal ganha um marcador e passa a aparecer na biblioteca do documento.",
        ],
      },
      {
        heading: "Instâncias e overrides",
        paragraphs: [
          "No painel Componentes, clique em Instância para criar uma cópia vinculada. Mover e redimensionar a instância é livre; texto, cor e visibilidade podem ser sobrescritos por instância.",
          "Editar o componente principal propaga a estrutura para todas as instâncias. O botão Restaurar remove os overrides.",
        ],
      },
      {
        heading: "Tokens",
        paragraphs: [
          "O painel Tokens guarda cores, estilos de texto e efeitos. Clique em um token para aplicar à seleção; use Salvar do texto/seleção para criar novos tokens a partir do que já está na tela.",
          "Os tokens são exportados como CSS variables no HTML+CSS, mantendo o produto consistente fora do editor.",
        ],
      },
    ],
  },
  {
    id: "exportacao",
    title: "Exportação",
    summary: "PNG, SVG, HTML+CSS, Tailwind, JSON e atlas 9-slice.",
    sections: [
      {
        heading: "PNG",
        paragraphs: [
          "Escolha um frame, a escala (1× a 4×) e exporte. A opção de fundo transparente remove o preenchimento do frame, mas mantém os filhos. Imagens são embutidas no arquivo.",
        ],
      },
      {
        heading: "SVG e HTML",
        paragraphs: [
          "O SVG preserva formas, textos, gradientes e imagens em um vetor editável. O HTML+CSS gera uma página autônoma com posições absolutas já resolvidas; o modo Tailwind usa classes utilitárias e o CDN para abrir direto no navegador.",
        ],
      },
      {
        heading: "Atlas de jogo",
        paragraphs: [
          "O atlas JSON lista cada camada com posição, tamanho, pivô central e margens de 9-slice derivadas dos raios. Use junto com o PNG exportado para montar sprites no Godot ou na Unity.",
        ],
        bullets: [
          "Exporte o frame inteiro em PNG na escala desejada.",
          "Importe o JSON no seu pipeline para cortar os sprites.",
          "9-slice é calculado a partir dos raios dos cantos.",
        ],
      },
    ],
  },
  {
    id: "atalhos",
    title: "Atalhos",
    summary: "As teclas que aceleram o dia a dia.",
    sections: [
      {
        heading: "Edição",
        paragraphs: ["Os atalhos não disparam enquanto o foco está em um campo de texto."],
        bullets: [
          "Ctrl+Z / Ctrl+Shift+Z: desfazer e refazer",
          "Ctrl+D: duplicar; Delete: excluir",
          "Ctrl+G / Ctrl+Shift+G: agrupar e desagrupar",
          "Ctrl+] / Ctrl+[: frente e trás",
          "Setas: mover 1 px; Shift+setas: 10 px",
        ],
      },
      {
        heading: "Ferramentas",
        paragraphs: ["V selecionar, F frame, R retângulo, O elipse, L linha, Y polígono, P caminho, T texto, I imagem, H mover tela."],
      },
      {
        heading: "Visualização",
        paragraphs: ["Ctrl+K busca, Ctrl+E exporta, Ctrl+Enter abre o preview e Shift+1 ajusta todos os frames."],
      },
    ],
  },
];

const EN: DocPage[] = [
  {
    id: "primeiros-passos",
    title: "Getting started",
    summary: "Create a project, pick a template and learn the editor.",
    sections: [
      {
        heading: "Create a project",
        paragraphs: [
          "On first launch you can start from scratch or pick a template. The document is autosaved in IndexedDB, so closing the app does not lose your work.",
          "Use the file button in the top bar to create a new project, open an existing .eligma file or save a copy to disk.",
        ],
      },
      {
        heading: "The editor",
        paragraphs: [
          "The top bar holds tools and zoom. The left panel shows pages, layers, images, components and tokens. The center is the infinite canvas; the right panel is the selection inspector.",
        ],
        bullets: [
          "P: pages and layers are separate; a project can have many pages.",
          "V: select; Space + drag pans; Ctrl+scroll zooms.",
          "F: draw a frame; R, O, L, T and I create the other layers.",
        ],
      },
      {
        heading: "Pick a template",
        paragraphs: [
          "The template gallery opens on first run. Each card creates an editable page with frames, text and auto-layout. Delete what you do not need and export the rest.",
        ],
      },
    ],
  },
  {
    id: "frames-auto-layout",
    title: "Frames and auto-layout",
    summary: "Screens, resolution presets, stacks, hug/fill and constraints.",
    sections: [
      {
        heading: "Frames and pages",
        paragraphs: [
          "A frame is the exportable screen: an artboard with its own width and height. Presets cover desktop, tablet, mobile, 720p, 1080p, 1440p, 4K, Steam and mobile landscape.",
          "For game projects, enable the safe-area toggle at the bottom left of the canvas.",
        ],
      },
      {
        heading: "Auto-layout",
        paragraphs: [
          "Select a frame or group and choose Horizontal or Vertical in the inspector. Auto-layout places children in layer order, honoring gap, padding, alignment and wrapping.",
          "Fixed, hug and fill sizing control how the container and its children respond to content. Hug grows the container; fill makes the child take the available space.",
        ],
        bullets: [
          "Gap is the space between children; padding is the inner margin.",
          "Stretch on the cross axis equalizes child width/height.",
          "Rotated children are not reliably supported by auto-layout.",
        ],
      },
      {
        heading: "Constraints",
        paragraphs: [
          "When a frame without auto-layout is resized, constraints decide whether children stay left/right/center, scale or stretch with the parent.",
        ],
      },
    ],
  },
  {
    id: "componentes-tokens",
    title: "Components and tokens",
    summary: "Turn frames into symbols, create instances and share styles.",
    sections: [
      {
        heading: "Create a component",
        paragraphs: [
          "Select a frame and use Inspector → Component → Create component, or the Components panel. The main frame gets a marker and appears in the document library.",
        ],
      },
      {
        heading: "Instances and overrides",
        paragraphs: [
          "In the Components panel, click Instance to create a linked copy. Moving and resizing is free; text, color and visibility can be overridden per instance.",
          "Editing the main component propagates structure to every instance. Reset removes the overrides.",
        ],
      },
      {
        heading: "Tokens",
        paragraphs: [
          "The Tokens panel stores colors, text styles and effects. Click a token to apply it to the selection; use Save from text/selection to create tokens from what is already on screen.",
          "Tokens are exported as CSS variables in HTML+CSS, keeping the product consistent outside the editor.",
        ],
      },
    ],
  },
  {
    id: "exportacao",
    title: "Export",
    summary: "PNG, SVG, HTML+CSS, Tailwind, JSON and 9-slice atlas.",
    sections: [
      {
        heading: "PNG",
        paragraphs: [
          "Pick a frame, a scale (1× to 4×) and export. The transparent option removes the frame fill but keeps children. Images are embedded in the file.",
        ],
      },
      {
        heading: "SVG and HTML",
        paragraphs: [
          "SVG preserves shapes, text, gradients and images as editable vectors. HTML+CSS generates a standalone page with resolved absolute positions; Tailwind mode uses utility classes and a CDN so it opens directly in the browser.",
        ],
      },
      {
        heading: "Game atlas",
        paragraphs: [
          "The atlas JSON lists each layer with position, size, centered pivot and 9-slice margins derived from corner radii. Use it with the exported PNG to build sprites in Godot or Unity.",
        ],
        bullets: [
          "Export the whole frame as PNG at the desired scale.",
          "Import the JSON into your pipeline to slice sprites.",
          "9-slice is calculated from the corner radii.",
        ],
      },
    ],
  },
  {
    id: "atalhos",
    title: "Shortcuts",
    summary: "Keys that speed up the day.",
    sections: [
      {
        heading: "Editing",
        paragraphs: ["Shortcuts do not fire while focus is inside a text field."],
        bullets: [
          "Ctrl+Z / Ctrl+Shift+Z: undo and redo",
          "Ctrl+D: duplicate; Delete: delete",
          "Ctrl+G / Ctrl+Shift+G: group and ungroup",
          "Ctrl+] / Ctrl+[: bring forward and send backward",
          "Arrows: move 1 px; Shift+arrows: 10 px",
        ],
      },
      {
        heading: "Tools",
        paragraphs: ["V select, F frame, R rectangle, O ellipse, L line, Y polygon, P path, T text, I image, H pan."],
      },
      {
        heading: "View",
        paragraphs: ["Ctrl+K search, Ctrl+E export, Ctrl+Enter preview and Shift+1 fit all frames."],
      },
    ],
  },
];

export const DOCS: Record<Locale, DocPage[]> = {
  pt: PT,
  en: EN,
  es: EN,
  zh: EN,
};

export interface UpdateEntry {
  version: string;
  date: string;
  title: string;
  notes: string[];
  status?: "released" | "next";
}

const UPDATES_BY_LOCALE: Record<Locale, UpdateEntry[]> = {
  pt: [
    {
      version: "0.2.0",
      date: "2026-12-03",
      title: "Próximo release em preparação",
      status: "next",
      notes: [
        "Nova aba de atualizações no site, com histórico e roadmap.",
        "Cabeçalho centralizado, menu mobile e seletor de idioma redesenhado.",
        "Documentação em cards com filtro, downloads com metadados de cada versão e contato que monta a issue no GitHub.",
        "Animações de entrada, revelação no scroll e suporte a prefers-reduced-motion.",
        "Textos do site traduzidos por completo em PT, EN, ES e ZH.",
      ],
    },
    {
      version: "0.1.0",
      date: "2026-12-03",
      title: "Primeira versão pública",
      notes: [
        "Editor com frames, formas, texto, imagens, grupos e páginas.",
        "Auto-layout, componentes, instâncias e tokens.",
        "Presets de jogo e web, safe area e régua.",
        "Exportação PNG, SVG, HTML+CSS, Tailwind, JSON e atlas 9-slice.",
        "Autosave, arquivos .eligma, backups e site em quatro idiomas.",
      ],
    },
  ],
  en: [
    {
      version: "0.2.0",
      date: "2026-12-03",
      title: "Next release in the making",
      status: "next",
      notes: [
        "New updates tab on the website, with history and roadmap.",
        "Centered header, mobile menu and redesigned language picker.",
        "Docs as cards with filtering, downloads with per-version metadata and a contact form that builds the GitHub issue.",
        "Entrance animations, scroll reveal and prefers-reduced-motion support.",
        "Website copy fully translated across PT, EN, ES and ZH.",
      ],
    },
    {
      version: "0.1.0",
      date: "2026-12-03",
      title: "First public version",
      notes: [
        "Editor with frames, shapes, text, images, groups and pages.",
        "Auto-layout, components, instances and tokens.",
        "Game and web presets, safe area and rulers.",
        "PNG, SVG, HTML+CSS, Tailwind, JSON and 9-slice atlas export.",
        "Autosave, .eligma files, backups and a four-language website.",
      ],
    },
  ],
  es: [
    {
      version: "0.2.0",
      date: "2026-12-03",
      title: "Próximo release en preparación",
      status: "next",
      notes: [
        "Nueva pestaña de novedades en el sitio, con historial y roadmap.",
        "Cabecera centrada, menú móvil y selector de idioma rediseñado.",
        "Documentación en tarjetas con filtro, descargas con metadatos de cada versión y contacto que arma el issue en GitHub.",
        "Animaciones de entrada, revelado al hacer scroll y soporte de prefers-reduced-motion.",
        "Textos del sitio traducidos por completo en PT, EN, ES y ZH.",
      ],
    },
    {
      version: "0.1.0",
      date: "2026-12-03",
      title: "Primera versión pública",
      notes: [
        "Editor con frames, formas, texto, imágenes, grupos y páginas.",
        "Auto-layout, componentes, instancias y tokens.",
        "Presets de juego y web, safe area y reglas.",
        "Exportación PNG, SVG, HTML+CSS, Tailwind, JSON y atlas 9-slice.",
        "Autosave, archivos .eligma, backups y sitio en cuatro idiomas.",
      ],
    },
  ],
  zh: [
    {
      version: "0.2.0",
      date: "2026-12-03",
      title: "下一个版本准备中",
      status: "next",
      notes: [
        "网站新增更新标签页，包含历史记录与路线图。",
        "居中导航、移动端菜单和重新设计的语言选择器。",
        "文档改为可筛选的卡片，下载页显示每个版本的元数据，联系页可直接生成 GitHub issue。",
        "入场动画、滚动显示动画，并支持 prefers-reduced-motion。",
        "网站文案已完整翻译为 PT、EN、ES 和 ZH。",
      ],
    },
    {
      version: "0.1.0",
      date: "2026-12-03",
      title: "首个公开版本",
      notes: [
        "支持框架、形状、文本、图像、组和页面的编辑器。",
        "自动布局、组件、实例和令牌。",
        "游戏与网页预设、安全区和标尺。",
        "导出 PNG、SVG、HTML+CSS、Tailwind、JSON 和 9-slice 图集。",
        "自动保存、.eligma 文件、备份以及四语言网站。",
      ],
    },
  ],
};

export function updatesFor(locale: Locale): UpdateEntry[] {
  return UPDATES_BY_LOCALE[locale] ?? UPDATES_BY_LOCALE.pt;
}
