import { useState } from "react";
import { Download, Github, Monitor, Moon, Palette, RotateCcw, Sun } from "lucide-react";
import { toast } from "sonner";
import { useEligmaStore } from "@/core/store";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { openExternal } from "@/lib/platform";
import { cn } from "@/lib/utils";

const ACCENTS = [
  { id: "blue", color: "#2f7fe0" },
  { id: "emerald", color: "#159a6a" },
  { id: "rose", color: "#e0436e" },
  { id: "amber", color: "#d98a0b" },
  { id: "slate", color: "#5b6472" },
] as const;

const THEMES = [
  { id: "light", label: "Claro", icon: Sun },
  { id: "dark", label: "Escuro", icon: Moon },
  { id: "system", label: "Sistema", icon: Monitor },
] as const;

export function SettingsDialog() {
  const open = useEligmaStore((state) => state.settingsOpen);
  const setOpen = useEligmaStore((state) => state.setSettingsOpen);
  const settings = useEligmaStore((state) => state.settings);
  const doc = useEligmaStore((state) => state.doc);
  const updateSettings = useEligmaStore((state) => state.updateSettings);
  const resetDocument = useEligmaStore((state) => state.resetDocument);
  const setExportOpen = useEligmaStore((state) => state.setExportOpen);
  const [confirmReset, setConfirmReset] = useState(false);
  const version = typeof __APP_VERSION__ === "string" ? __APP_VERSION__ : "0.1.0";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Configurações</DialogTitle>
          <DialogDescription>
            Preferências locais do Eligma. Nada é enviado para a nuvem.
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[60vh] space-y-4 overflow-auto pr-1">
          <section>
            <h3 className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Tema
            </h3>
            <div className="grid grid-cols-3 gap-1">
              {THEMES.map((theme) => {
                const Icon = theme.icon;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => updateSettings({ theme: theme.id })}
                    className={cn(
                      "flex h-8 items-center justify-center gap-1.5 border text-[11px]",
                      settings.theme === theme.id
                        ? "border-primary bg-primary/10 text-foreground"
                        : "border-border bg-background text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {theme.label}
                  </button>
                );
              })}
            </div>
          </section>

          <section>
            <h3 className="mb-1.5 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              <Palette className="h-3 w-3" /> Cor de destaque
            </h3>
            <div className="flex gap-1.5">
              {ACCENTS.map((accent) => (
                <button
                  key={accent.id}
                  type="button"
                  onClick={() => updateSettings({ accent: accent.id })}
                  className={cn(
                    "h-8 flex-1 border-2",
                    settings.accent === accent.id ? "border-foreground" : "border-transparent",
                  )}
                  style={{ backgroundColor: accent.color }}
                  aria-label={`Acento ${accent.id}`}
                  title={accent.id}
                />
              ))}
            </div>
          </section>

          <section>
            <h3 className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Canvas
            </h3>
            <div className="grid grid-cols-2 gap-1.5">
              <ToggleSetting
                label="Grade"
                active={settings.grid}
                onClick={() => updateSettings({ grid: !settings.grid })}
              />
              <ToggleSetting
                label="Encaixe"
                active={settings.snap}
                onClick={() => updateSettings({ snap: !settings.snap })}
              />
              <ToggleSetting
                label="Réguas"
                active={settings.rulers}
                onClick={() => updateSettings({ rulers: !settings.rulers })}
              />
              <ToggleSetting
                label="Minimapa"
                active={settings.minimap}
                onClick={() => updateSettings({ minimap: !settings.minimap })}
              />
              <ToggleSetting
                label="Safe area"
                active={settings.safeArea}
                onClick={() => updateSettings({ safeArea: !settings.safeArea })}
              />
              <ToggleSetting
                label="Animações"
                active={settings.animations}
                onClick={() => updateSettings({ animations: !settings.animations })}
              />
            </div>
            <label className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
              Tamanho da grade
              <input
                type="number"
                min={2}
                max={64}
                value={settings.gridSize}
                onChange={(event) => updateSettings({ gridSize: Math.max(2, Math.min(64, Number(event.target.value) || 8)) })}
                className="h-7 w-20 border border-input bg-background px-1.5 text-right text-[11px] text-foreground"
              />
            </label>
            <label className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
              Autosave
              <input
                type="checkbox"
                checked={settings.autosave}
                onChange={(event) => updateSettings({ autosave: event.target.checked })}
                className="h-4 w-4 accent-[hsl(var(--primary))]"
              />
            </label>
          </section>

          <section>
            <h3 className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Projeto
            </h3>
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span className="truncate">{doc.name}</span>
              <span>{doc.pages.length} página(s)</span>
            </div>
            <div className="mt-1.5 flex gap-1">
              <Button
                variant="outline"
                size="sm"
                className="h-7 flex-1 gap-1 text-[10px]"
                onClick={() => {
                  setOpen(false);
                  setExportOpen(true);
                }}
              >
                <Download className="h-3 w-3" /> Exportar projeto
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-7 flex-1 gap-1 text-[10px] text-destructive"
                onClick={() => setConfirmReset(true)}
              >
                <RotateCcw className="h-3 w-3" /> Recomeçar
              </Button>
            </div>
          </section>

          <section className="border-t border-border pt-3">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] font-medium">Eligma v{version}</p>
                <p className="text-[10px] text-muted-foreground">
                  Editor local-first de interfaces para jogos e web.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void openExternal("https://github.com/HenriqueNaTTo/Eligma")}
                className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground"
              >
                <Github className="h-3.5 w-3.5" /> GitHub
              </button>
            </div>
            <p className="mt-2 text-[9px] leading-relaxed text-muted-foreground">
              Tauri 2 · React 18 · TypeScript · Tailwind · Radix · Zustand · IndexedDB. Seus
              documentos ficam neste computador.
            </p>
          </section>
        </div>

        <ConfirmDialog
          open={confirmReset}
          onOpenChange={setConfirmReset}
          title="Recomeçar do zero?"
          description="O documento atual sai da tela, mas continua no autosave até você criar ou salvar outro projeto."
          confirmLabel="Recomeçar"
          destructive
          onConfirm={() => {
            resetDocument();
            toast.success("Documento reiniciado");
          }}
        />
      </DialogContent>
    </Dialog>
  );
}

function ToggleSetting({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex h-7 items-center justify-between border px-2 text-[10px]",
        active
          ? "border-primary/50 bg-primary/10 text-foreground"
          : "border-border bg-background text-muted-foreground",
      )}
    >
      {label}
      <span
        className={cn(
          "h-2 w-2 rounded-full",
          active ? "bg-primary" : "bg-muted-foreground/30",
        )}
      />
    </button>
  );
}
