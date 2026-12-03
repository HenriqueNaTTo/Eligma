# Formato `.eligma`

Um projeto é um arquivo JSON UTF-8 (extensão `.eligma` ou `.json`), com imagens embutidas como data URLs. A versão atual é `schemaVersion: 1` e a leitura é feita por `src/core/domain/migrations.ts`.

## Estrutura

```jsonc
{
  "schemaVersion": 1,
  "id": "doc_...",
  "name": "Projeto sem título",
  "mode": "web",                 // "web" | "game" | "free"
  "activePageId": "page_...",
  "pages": [
    {
      "id": "page_...",
      "name": "Página 1",
      "background": "#161616",
      "rootIds": ["frame_..."],
      "nodes": {
        "frame_...": {
          "id": "frame_...",
          "type": "frame",       // frame | group | rect | ellipse | line | polygon | path | text | image | instance
          "name": "HUD Full HD",
          "parentId": null,
          "children": ["text_..."],
          "x": 0, "y": 0, "width": 1920, "height": 1080,
          "rotation": 0,
          "visible": true,
          "locked": false,
          "opacity": 1,
          "blendMode": "normal",
          "radius": [0, 0, 0, 0],
          "fills": [
            { "id": "paint_...", "type": "solid", "color": "#070b10", "opacity": 1, "visible": true, "angle": 90, "stops": [] }
          ],
          "strokes": [],
          "effects": [],
          "clip": true,
          "constraints": { "horizontal": "left", "vertical": "top" },
          "layout": null,        // ou { mode, gap, padding: [t,r,b,l], primary, counter, wrap, width, height }
          "text": null,          // { content, fontFamily, fontSize, fontWeight, lineHeight, letterSpacing, align, verticalAlign, color, autoHeight }
          "image": null,         // { assetId, fit, cornerRadius }
          "path": null,          // { points: [{ x, y }], closed }
          "interactions": []     // { id, trigger, action, targetId, transition }
        }
      }
    }
  ],
  "components": {
    "component_...": { "id": "component_...", "name": "Botão", "nodeId": "frame_...", "pageId": "page_..." }
  },
  "styles": {
    "colors": [{ "id": "color_...", "name": "Primária", "color": "#3b82f6" }],
    "textStyles": [
      { "id": "textstyle_...", "name": "Título", "fontFamily": "Inter", "fontSize": 32, "fontWeight": 700, "lineHeight": 1.15, "letterSpacing": -0.02 }
    ],
    "effectStyles": [{ "id": "effectstyle_...", "name": "Cartão", "effects": [] }]
  },
  "assets": {
    "asset_...": { "id": "asset_...", "name": "sprite.png", "mime": "image/png", "width": 512, "height": 512, "size": 10240, "dataUrl": "data:image/png;base64,..." }
  },
  "createdAt": 1700000000000,
  "updatedAt": 1700000000000
}
```

## Regras

- **Coordenadas**: `x/y` de um nó são relativos ao pai. Frames raiz vivem no espaço da página. A rotação gira em torno do centro (`width/2`, `height/2`).
- **Ordem**: a última entrada de `children`/`rootIds` é desenhada por cima.
- **Auto-layout**: quando `layout.mode` é `horizontal` ou `vertical`, o app recalcula posições e tamanhos; `x/y` dos filhos são sobrescritos.
- **Componentes**: o frame principal tem `isComponent: true` e `componentId`; instâncias têm `type: "instance"` e o mesmo `componentId`. `overrides` é indexado pelo id do nó dentro do componente.
- **Assets**: `dataUrl` é embutido para o documento ser portátil. O limite do importador desktop é 16 MB por imagem.
- **Compatibilidade**: ao abrir, campos ausentes recebem padrões e `rootIds` é reconstruído a partir dos nós sem pai. IDs duplicados não são reescritos; projetos externos devem garantir unicidade.

## Exportação

- `.eligma` é o formato de edição.
- O JSON de exportação é o mesmo documento; o atlas tem um formato próprio (`frameToAtlas` em `src/core/export/atlas.ts`).
- O PNG embute os assets na rasterização; o SVG os referencia por data URL; o HTML os inclui no `src`.
