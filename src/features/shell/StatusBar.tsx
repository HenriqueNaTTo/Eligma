import { useActivePage, useEligmaStore } from "@/core/store";
import type { ToolId } from "@/core/domain/types";

const TOOL_LABELS: Record<ToolId, string> = {
  select: "Selecionar",
  frame: "Frame",
  rect: "Retângulo",
  ellipse: "Elipse",
  line: "Linha",
  polygon: "Polígono",
  path: "Caminho",
  text: "Texto",
  image: "Imagem",
  hand: "Mover tela",
  zoom: "Zoom",
};

export function StatusBar() {
  const tool = useEligmaStore((state) => state.tool);
  const selection = useEligmaStore((state) => state.selection);
  const viewport = useEligmaStore((state) => state.viewport);
  const saveState = useEligmaStore((state) => state.saveState);
  const page = useActivePage();
  const version = typeof __APP_VERSION__ === "string" ? __APP_VERSION__ : "0.1.0";

  return (
    <footer className="flex h-6 shrink-0 items-center gap-3 border-t border-border bg-[hsl(var(--sidebar))] px-2 text-[9.5px] text-muted-foreground">
      <span className="font-medium text-foreground">{TOOL_LABELS[tool]}</span>
      <span className="text-border">|</span>
      <span>
        {selection.length === 0
          ? "Nada selecionado"
          : `${selection.length} camada${selection.length > 1 ? "s" : ""} selecionada${selection.length > 1 ? "s" : ""}`}
      </span>
      <span className="text-border">|</span>
      <span className="truncate">{page.name}</span>
      <span className="text-border">|</span>
      <span className="truncate">{Object.keys(page.nodes).length} camadas</span>
      <div className="flex-1" />
      <span className="hidden md:inline">Ctrl+K busca · Ctrl+E exportar · Shift+1 ajustar</span>
      <span className="text-border">|</span>
      <span>{Math.round(viewport.zoom * 100)}%</span>
      <span className="text-border">|</span>
      <span className={saveState === "error" ? "text-destructive" : ""}>
        {saveState === "saving" ? "salvando…" : saveState === "error" ? "falha ao salvar" : "local-first"}
      </span>
      <span className="text-border">|</span>
      <span>v{version}</span>
    </footer>
  );
}
