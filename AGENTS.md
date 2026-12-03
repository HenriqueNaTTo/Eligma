# Eligma — instruções para agentes

App desktop **local-first** para desenhar interfaces de jogos e de sites, inspirado no Figma e com o mesmo visual do EliasNote. Stack: Tauri 2 + React 18 + TypeScript + Tailwind + Zustand/Immer + IndexedDB. O site público fica em `src/landing` e é publicado separado do app.

## Comandos

```bash
npm run dev                 # Vite em http://localhost:1420
npm run typecheck           # tsc --noEmit
npm test                    # vitest run
npm run build               # typecheck + build do app e da landing interna
npm run build:site          # build somente do site (dist-site)
npm run tauri dev           # app desktop
npm run tauri build -- --bundles nsis
npm run icons               # regenera src-tauri/icons a partir de public/favicon.svg
npm run version:set 0.2.0   # sincroniza versão em package, Tauri, Rust, lock e site
npm run release -- --dry-run
npm run release -- "feat: ..." --minor
```

## Arquitetura

- `src/core/domain/` — tipos da cena, geometria/matrizes, auto-layout, componentes, presets, templates e migrações do `.eligma`. Sem imports de `features/`.
- `src/core/store/` — Zustand + Immer; `updateDoc` aplica mutações e recompõe o auto-layout; undo/redo por snapshots.
- `src/core/persistence/` — autosave em IndexedDB e comandos Tauri para arquivos, recentes e backups.
- `src/core/export/` — geradores puros de SVG/HTML/Tailwind/atlas/JSON; `src/features/export/png.tsx` renderiza PNG via `html-to-image`.
- `src/features/editor/` — Stage, renderer DOM/SVG, seleção, snapping e réguas.
- `src/features/inspector/` e `src/features/panels/` — propriedades, camadas, páginas, assets, componentes e tokens.
- `src/features/prototype/` — preview navegável com hotspots.
- `src/landing/` — site (conteúdo em `site.ts`, docs em `docs.ts`, previews em `components/AppPreview.tsx`).
- `src-tauri/` — comandos `project_*`, `file_*`, `asset_import`, `recent_*`, `backup_*`; permissões em `capabilities/default.json`.

## Convenções

- TypeScript estrito (`noUnusedLocals`/`noUnusedParameters`); alias `@/`.
- Estado só muda via `updateDoc`/actions do store; nunca mutar `doc` fora do Immer.
- Textos de interface em português; identificadores e código em inglês.
- O renderer é DOM+SVG, com `transform` por nó. Um novo tipo de nó exige: `types.ts`, `factories.ts`, `NodeView.tsx`, `Inspector.tsx`, `LayersPanel.tsx`, `atlas.ts`, `templates.ts` e, se exportável, os geradores.
- O site é a vitrine: ao adicionar um recurso visível, atualize `src/landing/site.ts`, `docs.ts`, `data.ts` e o changelog.

## Rotina de release

1. `npm run typecheck && npm test && npm run build && npm run build:site`.
2. Se houver Rust: `cargo check --manifest-path src-tauri/Cargo.toml`.
3. `npm run release -- "feat: descrição"` (ou `--minor`); o script sincroniza a versão, cria commit/tag e faz push.
4. O site é publicado pelo push na `main` (Vercel configurado em `vercel.json`).
5. Se a release mudar algo visível, revise `README.md`, `docs/FEATURES.md` e `docs/SHORTCUTS.md` antes de divulgar.
