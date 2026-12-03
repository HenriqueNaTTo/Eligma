# Release

## Pré-requisitos

- Node 20+ e `npm ci`.
- Rust 1.77+ para o app desktop.
- Repositório git com remote `origin` e branch `main`.
- Para o site: projeto na Vercel apontando para o repositório (build `npm run build:site`, saída `dist-site`).

## Verificação local

```bash
npm run typecheck
npm test
npm run build
npm run build:site
cargo check --manifest-path src-tauri/Cargo.toml   # se houver Rust
```

## Release do app

```bash
npm run release -- --dry-run             # mostra o plano
npm run release -- "feat: ..."           # patch (0.1.0 → 0.1.1)
npm run release -- "feat: ..." --minor   # minor (0.1.0 → 0.2.0)
```

O `scripts/release.mjs`:

1. valida git, branch (`main`/`master`) e árvore suja;
2. roda typecheck, testes, build do app e build do site;
3. roda `cargo check` se `src-tauri` mudou;
4. chama `set-version.mjs` (package.json, `tauri.conf.json`, `Cargo.toml`, `Cargo.lock`, `APP_VERSION` do site);
5. cria commit `chore(release): vX.Y.Z`, tag `vX.Y.Z` e faz push com `--follow-tags`.

O workflow `.github/workflows/release.yml` é disparado pela tag `v*` e gera um release draft com o instalador NSIS no Windows. Revise o draft, publique-o e só então os links `releases/latest` do site passam a apontar para essa versão. O instalador local é:

```bash
npm run tauri build -- --bundles nsis
```

Saída em `src-tauri/target/release/bundle/nsis/`.

## Site

O site é estático. A Vercel usa `vercel.json`:

- `buildCommand`: `npm run build:site`
- `outputDirectory`: `dist-site`
- headers de cache e segurança

Para publicar manualmente:

```bash
npm run build:site
npx vercel deploy dist-site --prod
```

Depois de publicar o app, atualize:

- `src/landing/site.ts` / `data.ts` (recursos, versão, links de download);
- `src/landing/docs.ts` (novos guias e changelog);
- `README.md` e `docs/FEATURES.md`.

## Checklist

- [ ] Typecheck, testes e builds verdes.
- [ ] `cargo check` verde (quando aplicável).
- [ ] Versão sincronizada no app, Rust, lock e site.
- [ ] Instalador gerado e aberto em uma máquina limpa.
- [ ] Site com os links de release corretos.
- [ ] Changelog atualizado.
