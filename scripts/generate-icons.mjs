import { execSync } from "node:child_process";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
execSync("npx tauri icon public/favicon.svg", { cwd: root, stdio: "inherit" });
console.log("Ícones gerados em src-tauri/icons.");
