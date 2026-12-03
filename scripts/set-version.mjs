import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const version = process.argv[2];

if (!version || !/^\d+\.\d+\.\d+$/.test(version)) {
  console.error("Uso: npm run version:set 0.2.0");
  process.exit(1);
}

function edit(relative, transform) {
  const file = resolve(root, relative);
  const before = readFileSync(file, "utf8");
  const after = transform(before);
  if (after !== before) writeFileSync(file, after);
  console.log(`• ${relative} → ${version}`);
}

edit("package.json", (raw) => {
  const json = JSON.parse(raw);
  json.version = version;
  return `${JSON.stringify(json, null, 2)}\n`;
});

edit("src-tauri/tauri.conf.json", (raw) => {
  const json = JSON.parse(raw);
  json.version = version;
  return `${JSON.stringify(json, null, 2)}\n`;
});

edit("src-tauri/Cargo.toml", (raw) =>
  raw.replace(/(\[package\][\s\S]*?\nversion = ")[^"]+(")/, `$1${version}$2`),
);

edit("src-tauri/Cargo.lock", (raw) =>
  raw.replace(/(name = "eligma"\nversion = ")[^"]+(")/, `$1${version}$2`),
);

edit("src/landing/data.ts", (raw) =>
  raw.replace(/export const APP_VERSION = "[^"]+";/, `export const APP_VERSION = "${version}";`),
);

console.log(`Versão sincronizada em package.json, Tauri, Rust, lock e site.`);
