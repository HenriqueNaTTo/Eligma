# Eligma

**Editor local-first de interfaces para jogos e sites.** Desenhe frames, componentes e HUDs em um canvas infinito e exporte para PNG, SVG, HTML+CSS, Tailwind ou atlas 9-slice — sem conta, sem nuvem e sem telemetria.

O Eligma é um irmão do [EliasNote](https://github.com/HenriqueNaTTo/EliasNote): mantém a mesma linguagem visual sóbria, os cantos retos, o canvas pontilhado e a obsessão por dados locais.

## O que ele faz

- **Frames e páginas** com presets de 720p, 1080p, QHD, 4K, Steam, desktop, tablet e mobile.
- **Auto-layout** horizontal/vertical com gap, padding, hug/fill, stretch e quebra de linha.
- **Componentes e instâncias** com overrides de texto, cor e visibilidade.
- **Tokens** de cor, tipografia e efeito.
- **Game UI**: safe area, overlay de HUD, atlas JSON com pivô e 9-slice.
- **Protótipos**: ligue frames com hotspots e apresente em tela cheia.
- **Exportação**: PNG 1×–4×, SVG, HTML+CSS autônomo, Tailwind, JSON e atlas.
- **Local-first**: autosave em IndexedDB, arquivos `.eligma`, recentes e backups no disco.

## Stack

Tauri 2 · Rust · React 18 · TypeScript estrito · Vite · Tailwind CSS · Radix UI · lucide-react · Zustand + Immer · IndexedDB (`idb`) · html-to-image · Vitest.

## Começando

Requisitos: Node 20+, Rust 1.77+ e as dependências de sistema do Tauri 2 (WebView2 no Windows, webkit2gtk no Linux).

```bash
npm install
npm run dev            # app no navegador em http://localhost:1420
npm run tauri dev      # app desktop
```

O primeiro boot abre a galeria de templates. Escolha um HUD, menu, landing page, dashboard ou app mobile e comece a editar.

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Vite em `http://localhost:1420` |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest (domínio, exportadores, app e site) |
| `npm run build` | typecheck + build do app e da landing interna |
| `npm run build:site` | build do site em `dist-site` |
| `npm run preview:site` | prévia do build do site |
| `npm run tauri dev` | app desktop |
| `npm run tauri build -- --bundles nsis` | instalador Windows |
| `npm run icons` | regenera os ícones a partir de `public/favicon.svg` |
| `npm run version:set 0.2.0` | sincroniza a versão em package/Tauri/Rust/site |
| `npm run release -- --dry-run` | mostra o plano de release |
| `npm run release -- "feat: ..."` | typecheck, testes, builds, commit, tag e push |

## Estrutura

```
src/
  core/domain/       cena, geometria, auto-layout, componentes, presets, templates, migrações
  core/store/        Zustand + Immer, histórico, seleção, viewport
  core/persistence/  IndexedDB, Tauri, recentes, backups
  core/export/       SVG, HTML, Tailwind, atlas, JSON, download
  features/editor/   Stage, NodeView, seleção, snapping, réguas, minimapa
  features/panels/   páginas, camadas, assets, componentes, tokens
  features/inspector/seções de propriedades
  features/prototype/preview com hotspots
  features/export/   PNG + diálogo de exportação
  landing/           site público (pt/en/es/zh)
  src-tauri/         shell Tauri, comandos de arquivo, permissões e ícones
```

## Formato `.eligma`

O projeto é um JSON versionado (`schemaVersion: 1`) com páginas, nós, componentes, estilos e assets embutidos como data URLs. O formato é documentado em [`docs/FILE-FORMAT.md`](docs/FILE-FORMAT.md) e validado por `src/core/domain/migrations.ts` ao abrir.

Imagens ficam dentro do documento (limite de 16 MB por asset na importação pelo desktop). Para projetos grandes, prefira assets externos no pipeline final.

## Site

O site promocional fica em `src/landing` e usa a mesma paleta e o mesmo canvas pontilhado do app. Ele é multilíngue (português, inglês, espanhol e chinês), tem documentação, downloads, changelog e contato via GitHub.

```bash
npm run build:site
npm run preview:site
```

O deploy é estático (`dist-site`) e está configurado para Vercel em `vercel.json`. Para publicar em outro host, aponte o diretório de saída para `dist-site`.

## Qualidade

- `npm run typecheck` — TypeScript estrito, sem `any` implícito.
- `npm test` — 22 testes cobrindo geometria, auto-layout, migrações, exportadores, o fluxo inicial do app e a navegação do site.
- `cargo check --manifest-path src-tauri/Cargo.toml` — shell desktop.
- `npm run build` e `npm run build:site` — builds de produção.

## Limites conhecidos

- Sem colaboração em tempo real, contas ou sincronização em nuvem.
- Sem importação de `.fig`/`.sketch` e sem plugins.
- Auto-layout não suporta filhos rotacionados de forma confiável.
- A exportação HTML usa posições absolutas resolvidas; não gera componentes React/Vue.
- O PNG é rasterizado no WebView; para saídas muito grandes (4K @4×), o uso de memória cresce.

## Licença

MIT. Veja [`LICENSE`](LICENSE).
