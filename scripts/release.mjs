import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const minor = args.includes("--minor");
const message = args.filter((arg) => !arg.startsWith("--")).join(" ").trim();

function run(command, options = {}) {
  console.log(`\n$ ${command}`);
  if (dryRun) return "";
  return execSync(command, { cwd: root, stdio: options.capture ? "pipe" : "inherit", encoding: "utf8" });
}

function capture(command) {
  if (dryRun) return "";
  try {
    return execSync(command, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return "";
  }
}

if (!dryRun && !capture("git rev-parse --is-inside-work-tree")) {
  console.error("Inicie um repositório git antes de publicar: git init && git add -A && git commit -m \"init\"");
  process.exit(1);
}

const packageJson = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8"));
const [major, currentMinor, patch] = packageJson.version.split(".").map(Number);
const next = minor
  ? `${major}.${currentMinor + 1}.0`
  : `${major}.${currentMinor}.${patch + 1}`;

console.log(`Release do Eligma ${packageJson.version} → ${next}`);
if (dryRun) {
  console.log("Plano:");
  console.log("  1. npm run typecheck");
  console.log("  2. npm test");
  console.log("  3. npm run build");
  console.log("  4. npm run build:site");
  console.log("  5. cargo check --manifest-path src-tauri/Cargo.toml (se houver Rust alterado)");
  console.log(`  6. npm run version:set ${next}`);
  console.log("  7. git add -A && git commit && git tag && git push origin HEAD --follow-tags");
  process.exit(0);
}

const changed = capture("git status --porcelain");
if (!changed) {
  console.error("Nada para publicar: a árvore está limpa.");
  process.exit(1);
}

const branch = capture("git rev-parse --abbrev-ref HEAD");
if (branch !== "main" && branch !== "master") {
  console.error(`Publique a partir de main/master (branch atual: ${branch}).`);
  process.exit(1);
}

run("npm run typecheck");
run("npm test");
run("npm run build");
run("npm run build:site");

const rustChanged = changed
  .split(/\r?\n/)
  .some((line) => /src-tauri\/.*\.(rs|toml|json)$/.test(line) || line.includes("Cargo.lock"));
if (rustChanged) run("cargo check --manifest-path src-tauri/Cargo.toml");

run(`npm run version:set ${next}`);
run("git add -A");
run(`git commit -m "chore(release): v${next}"`);
run(`git tag -a v${next} -m "Eligma v${next}"`);
run("git push origin HEAD --follow-tags");

if (message) console.log(`Nota da release: ${message}`);
console.log(`\nEligma v${next} publicado. O site é publicado pelo push na main (Vercel).`);
