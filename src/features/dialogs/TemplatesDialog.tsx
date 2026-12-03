import { Gamepad2, LayoutTemplate, Monitor, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { useEligmaStore } from "@/core/store";
import { buildTemplatePage, TEMPLATES } from "@/core/domain/templates";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const MODE_ICON = {
  game: Gamepad2,
  web: Monitor,
  free: LayoutTemplate,
} as const;

export function TemplatesDialog() {
  const open = useEligmaStore((state) => state.templatesOpen);
  const setOpen = useEligmaStore((state) => state.setTemplatesOpen);
  const updateDoc = useEligmaStore((state) => state.updateDoc);
  const setSelection = useEligmaStore((state) => state.setSelection);
  const fitToScreen = useEligmaStore((state) => state.fitToScreen);

  const apply = (id: string) => {
    const template = TEMPLATES.find((item) => item.id === id);
    if (!template) return;
    const page = buildTemplatePage(id);
    if (!page) return;
    updateDoc((draft) => {
      const isEmpty = draft.pages.length === 1 && draft.pages[0].rootIds.length === 0;
      if (isEmpty) {
        const currentId = draft.pages[0].id;
        page.id = currentId;
        draft.pages[0] = page;
        draft.activePageId = currentId;
      } else {
        draft.pages.push(page);
        draft.activePageId = page.id;
      }
      draft.mode = template.mode;
    });
    setSelection([]);
    setOpen(false);
    toast.success(`Template "${template.name}" aplicado`);
    setTimeout(() => {
      const stage = document.querySelector<HTMLElement>("[data-stage]");
      if (stage) fitToScreen({ width: stage.clientWidth, height: stage.clientHeight });
    }, 60);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Comece com um template</DialogTitle>
          <DialogDescription>
            Um ponto de partida editável para HUDs, menus, landing pages e apps. Tudo é composto por
            frames, auto-layout e tokens que você pode mudar.
          </DialogDescription>
        </DialogHeader>
        <div className="grid max-h-[60vh] grid-cols-1 gap-2 overflow-auto pr-1 sm:grid-cols-2">
          {TEMPLATES.map((template) => {
            const Icon = MODE_ICON[template.mode] ?? LayoutTemplate;
            return (
              <button
                key={template.id}
                type="button"
                onClick={() => apply(template.id)}
                className="group flex flex-col overflow-hidden border border-border bg-background text-left transition-colors hover:border-primary/50"
              >
                <div
                  className="relative flex h-24 items-end gap-1 p-2"
                  style={{
                    background: `radial-gradient(circle at 80% 0%, ${template.accent}33, transparent 60%), #10141b`,
                  }}
                >
                  <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(to_right,#ffffff10_1px,transparent_1px),linear-gradient(to_bottom,#ffffff10_1px,transparent_1px)] [background-size:14px_14px]" />
                  <div className="relative flex w-full items-end gap-1.5">
                    <div className="h-9 w-14 border border-white/15 bg-white/5" />
                    <div className="flex-1 space-y-1">
                      <div className="h-1.5 w-4/5 rounded-full" style={{ backgroundColor: template.accent }} />
                      <div className="h-1.5 w-3/5 rounded-full bg-white/20" />
                      <div className="h-1.5 w-2/5 rounded-full bg-white/10" />
                    </div>
                    <div className="h-12 w-16 border border-white/15 bg-white/5" />
                  </div>
                  <div className="absolute right-2 top-2 flex items-center gap-1">
                    <Badge variant="secondary" className="gap-1 text-[9px]">
                      <Icon className="h-2.5 w-2.5" />
                      {template.mode === "game" ? "Jogo" : template.mode === "web" ? "Web" : "Livre"}
                    </Badge>
                  </div>
                </div>
                <div className="border-t border-border p-2">
                  <p className="text-[12px] font-medium">{template.name}</p>
                  <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-muted-foreground">
                    {template.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
        <div className="flex items-center justify-between border-t border-border pt-2 text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1">
            <Smartphone className="h-3 w-3" /> Web, mobile e game UI
          </span>
          <span className={cn("hidden sm:inline")}>Clique em um card para criar a página</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
