# Arquitetura

## Visão geral

```
React UI (features)
   │  seleção, ferramentas, inspector
   ▼
Zustand + Immer (core/store)
   │  updateDoc + reflowPage
   ▼
Domínio puro (core/domain)
   │  cena, geometria, auto-layout, componentes
   ├──► persistência (IndexedDB / Tauri)
   └──► exportadores (SVG/HTML/Tailwind/atlas/PNG)
```

## Renderer

O canvas é **DOM + SVG**, não WebGL:

- Cada nó vira uma `div` absoluta com `left/top/width/height` e `transform: rotate()`; o mundo inteiro é um container com `translate(pan) scale(zoom)`.
- Texto é HTML real, nítido em qualquer zoom e editável in-place.
- Imagens são `<img>` com data URL; formas vetoriais usam `<svg>`.
- O hit-test é geométrico (`core/domain/geometry.ts`): a posição do ponteiro é convertida para o espaço local do nó com a inversa da matriz acumulada.
- Seleção, guias, réguas e minimapa são overlays em coordenadas de tela.

Vantagens: exportação HTML fiel, protótipo interativo, reuso do design system. Limite: milhares de nós simultâneos podem custar; a árvore usa `memo` por nó e o domínio está desacoplado do renderer caso seja necessário trocar para canvas/WebGL.

## Estado e histórico

- `updateDoc(mutator, { history })` aplica `produce` no documento e chama `reflowPage` em todas as páginas.
- O histórico guarda snapshots imutáveis do documento (structural sharing do Immer), com limite de 80.
- Gestos contínuos (mover/redimensionar) chamam `pushHistory()` uma vez e atualizam com `history: false`.
- Seleção, ferramenta, viewport e estado de UI ficam fora do documento.

## Auto-layout

`reflowNode` desce a árvore, mede texto com canvas, calcula o tamanho do container (hug/fixed), aplica fill/stretch e posiciona os filhos. A função é idempotente e roda após cada mutação. Constraints são aplicadas quando um frame sem layout é redimensionado.

## Persistência

- **IndexedDB** (`idb`): autosave, configurações, recentes (no navegador) e backups.
- **Tauri**:
  - `project_read` / `project_write`: arquivos `.eligma` com limite de 64 MB e gravação atômica.
  - `file_write` / `file_write_binary`: exportações.
  - `asset_import`: imagem → base64 + MIME.
  - `recent_add` / `recent_list`: `recent.json` no app data.
  - `backup_create/list/read/delete`: `backups/*.json` com retenção de 12.
- O autosave é debounced (700 ms) e marca o indicador de salvamento.

## Exportação

- Geradores puros em `core/export`: o SVG serializa formas, texto, gradientes e imagens; o HTML resolve posições absolutas; o Tailwind gera classes para o CDN; o atlas lista sprites com pivô e 9-slice.
- PNG usa `html-to-image` em um container offscreen com `NodeView`; fontes são aguardadas antes da rasterização.
- `saveFile` escolhe diálogo nativo (Tauri) ou download (navegador).

## Design system

- Variáveis HSL em `src/styles/globals.css` (paleta neutra, primária azul, dark mode, `--radius: 0.125rem`).
- Cantos retos de 2 px forçados globalmente para manter a identidade do EliasNote.
- `tailwind.config.js` define fontes, sombras, bordas e animações.
- Componentes Radix em `src/components/ui` e diálogos de feedback em `src/components/feedback`.
- O site compartilha `globals.css` + `landing.css` e usa a mesma marca (`AppMark` em SVG).

## Testes

- `geometry.test.ts`: matrizes, rotação, hit-test, snapping, fit.
- `layout.test.ts`: filas, hug, fill e medição de texto.
- `migrations.test.ts`: serialização e reconstrução de roots.
- `exporters.test.ts`: SVG, HTML, Tailwind, atlas.
- `LandingApp.test.tsx`: navegação, docs e idiomas.
- `App.test.tsx`: boot, template e undo.

`src/test/setup.ts` fornece jsdom + `fake-indexeddb`, `ResizeObserver`, `matchMedia`, `IntersectionObserver`, `PointerEvent` e medição de texto.
