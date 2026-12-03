# Recursos do Eligma

## Canvas e páginas

- Canvas infinito com grade, réguas, minimapa, snapping e guias inteligentes.
- Páginas independentes; cada uma tem fundo, frames e camadas próprias.
- Frames com presets:
  - Web: 1440×900, 1920×1080, 768×1024, 390×844.
  - Jogo: 1280×720, 1920×1080, 2560×1440, 3840×2160, mobile landscape/retrato.
  - Loja: Steam capsule 616×353, header 460×215, ícone 512.
- Seleção múltipla por clique, Shift+clique e laço; mover, redimensionar, rotacionar, agrupar e reordenar.
- Duplicar, excluir, frente/trás, alinhamento e distribuição.
- Histórico com desfazer/refazer e coalescência por gesto.

## Camadas

- Frame, grupo, retângulo, elipse, linha, polígono, caminho, texto, imagem e instância.
- Preenchimentos sólidos, lineares e radiais; bordas com cor, largura, alinhamento e tracejado.
- Sombras (externa/interna), blur, opacidade e modos de mesclagem.
- Raios independentes nos quatro cantos.
- Visibilidade, bloqueio e renomeação na árvore de camadas.

## Auto-layout e constraints

- Direção horizontal/vertical, gap, padding, alinhamento primário e transversal.
- Tamanhos `fixed`, `hug` e `fill`; stretch; quebra de linha.
- Constraints para frames sem auto-layout: left/right/center/scale/left-right e top/bottom/center/scale/top-bottom.

## Texto

- Conteúdo multilinha, edição in-place, altura automática.
- Família, tamanho, peso, line-height, letter-spacing, alinhamento e cor.
- Fontes self-hosted (Inter e JetBrains Mono) no app e no site.

## Componentes e tokens

- Frame principal marcado como componente; biblioteca no painel Componentes.
- Instâncias vinculadas com overrides de texto, cor, visibilidade, opacidade e tamanho.
- Restaurar overrides e navegar até a origem.
- Tokens de cor, estilo de texto e efeito, aplicáveis por clique.

## Fontes de imagem

- Importação pelo diálogo nativo (desktop) ou pelo seletor do navegador.
- Arrastar-e-soltar imagens para o canvas.
- Biblioteca de assets com inserção por clique e remoção.
- Assets embutidos no `.eligma` como data URL.

## Protótipo e preview

- Hotspots por clique ou hover, com destino para qualquer frame do projeto.
- Preview em tela cheia com ajuste à janela ou 100%.
- Histórico de navegação e seletor de frames.
- Transições instantânea, fade e slide (a apresentação usa fade).

## Exportação

| Formato | Conteúdo | Observações |
|---|---|---|
| PNG | Frame rasterizado | 1× a 4×, opção transparente |
| SVG | Vetor | Formas, texto, gradientes, imagens e sombras |
| HTML + CSS | Página autônoma | Posições resolvidas, fontes via Google Fonts |
| Tailwind | HTML com classes | CDN do Tailwind para abrir direto |
| Atlas JSON | Sprites | `x/y/w/h`, pivô central e 9-slice pelos raios |
| JSON | Documento `.eligma` | Backup portátil |

## Dados e arquivos

- Autosave debounced no IndexedDB.
- Abrir/salvar `.eligma` (desktop com diálogo nativo; navegador com download/upload).
- Recentes no app data (desktop) e no IndexedDB (navegador).
- Backups manuais e automáticos (a cada 20 autosaves), com limite de 12.
- Configurações de tema, acento, grade, snapping, réguas, minimapa, safe area e animações.

## Site

- Quatro idiomas: português, inglês, espanhol e chinês.
- Home, recursos, templates, downloads, documentação, changelog, sobre e contato.
- Tema claro/escuro, animações de reveal e preview interativo do editor.
- Deploy estático em `dist-site`.
