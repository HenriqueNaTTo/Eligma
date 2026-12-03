import { Component, Files, Image, Layers, Palette } from "lucide-react";
import { useEligmaStore } from "@/core/store";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { PagesPanel } from "@/features/panels/PagesPanel";
import { LayersPanel } from "@/features/panels/LayersPanel";
import { AssetsPanel } from "@/features/panels/AssetsPanel";
import { ComponentsPanel } from "@/features/panels/ComponentsPanel";
import { TokensPanel } from "@/features/panels/TokensPanel";
import type { LeftTab } from "@/core/store/types";
import { cn } from "@/lib/utils";

const TABS: { id: LeftTab; label: string; icon: typeof Files }[] = [
  { id: "pages", label: "Páginas", icon: Files },
  { id: "layers", label: "Camadas", icon: Layers },
  { id: "assets", label: "Assets", icon: Image },
  { id: "components", label: "Componentes", icon: Component },
  { id: "tokens", label: "Tokens", icon: Palette },
];

export function LeftPanel() {
  const leftTab = useEligmaStore((state) => state.leftTab);
  const setLeftTab = useEligmaStore((state) => state.setLeftTab);
  const width = useEligmaStore((state) => state.settings.leftPanelWidth);
  const updateSettings = useEligmaStore((state) => state.updateSettings);

  return (
    <aside
      className="relative flex shrink-0 border-r border-border bg-[hsl(var(--sidebar))]"
      style={{ width }}
    >
      <div className="flex w-11 shrink-0 flex-col items-center gap-1 border-r border-border py-2">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = leftTab === tab.id;
          return (
            <Tooltip key={tab.id}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => setLeftTab(tab.id)}
                  className={cn(
                    "grid h-8 w-8 place-items-center border text-muted-foreground",
                    active
                      ? "border-border bg-card text-foreground"
                      : "border-transparent hover:bg-accent hover:text-foreground",
                  )}
                  aria-label={tab.label}
                  aria-pressed={active}
                >
                  <Icon className="h-4 w-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">{tab.label}</TooltipContent>
            </Tooltip>
          );
        })}
        <div className="flex-1" />
      </div>

      <div className="min-w-0 flex-1">
        {leftTab === "pages" ? <PagesPanel /> : null}
        {leftTab === "layers" ? <LayersPanel /> : null}
        {leftTab === "assets" ? <AssetsPanel /> : null}
        {leftTab === "components" ? <ComponentsPanel /> : null}
        {leftTab === "tokens" ? <TokensPanel /> : null}
      </div>

      <div
        role="separator"
        aria-label="Redimensionar painel esquerdo"
        className="absolute -right-1 top-0 z-30 h-full w-2 cursor-col-resize hover:bg-primary/20"
        onPointerDown={(event) => {
          event.preventDefault();
          const startX = event.clientX;
          const startWidth = width;
          const onMove = (moveEvent: PointerEvent) => {
            const next = Math.min(380, Math.max(210, startWidth + moveEvent.clientX - startX));
            updateSettings({ leftPanelWidth: next });
          };
          const onUp = () => {
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", onUp);
          };
          window.addEventListener("pointermove", onMove);
          window.addEventListener("pointerup", onUp);
        }}
      />
    </aside>
  );
}
