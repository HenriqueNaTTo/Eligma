import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useEligmaStore } from "@/core/store";

const GROUPS: { title: string; items: { label: string; keys: string[] }[] }[] = [
  {
    title: "Ferramentas",
    items: [
      { label: "Selecionar", keys: ["V"] },
      { label: "Frame", keys: ["F"] },
      { label: "Retângulo", keys: ["R"] },
      { label: "Elipse", keys: ["O"] },
      { label: "Linha", keys: ["L"] },
      { label: "Polígono", keys: ["Y"] },
      { label: "Caminho", keys: ["P"] },
      { label: "Texto", keys: ["T"] },
      { label: "Imagem", keys: ["I"] },
      { label: "Mover tela", keys: ["H"] },
    ],
  },
  {
    title: "Edição",
    items: [
      { label: "Desfazer", keys: ["Ctrl", "Z"] },
      { label: "Refazer", keys: ["Ctrl", "Shift", "Z"] },
      { label: "Duplicar", keys: ["Ctrl", "D"] },
      { label: "Agrupar", keys: ["Ctrl", "G"] },
      { label: "Desagrupar", keys: ["Ctrl", "Shift", "G"] },
      { label: "Excluir", keys: ["Delete"] },
      { label: "Trazer para frente", keys: ["Ctrl", "]"] },
      { label: "Enviar para trás", keys: ["Ctrl", "["] },
      { label: "Mover 1 px", keys: ["↑", "↓", "←", "→"] },
      { label: "Mover 10 px", keys: ["Shift", "setas"] },
    ],
  },
  {
    title: "Visualização",
    items: [
      { label: "Zoom +", keys: ["Ctrl", "+"] },
      { label: "Zoom −", keys: ["Ctrl", "−"] },
      { label: "Zoom 100%", keys: ["Ctrl", "0"] },
      { label: "Ajustar à tela", keys: ["Shift", "1"] },
      { label: "Grade", keys: ["G"] },
      { label: "Inspector", keys: ["Ctrl", "Shift", "I"] },
      { label: "Tema", keys: ["Ctrl", "Shift", "L"] },
      { label: "Preview", keys: ["Ctrl", "Enter"] },
    ],
  },
  {
    title: "Arquivo",
    items: [
      { label: "Busca global", keys: ["Ctrl", "K"] },
      { label: "Exportar", keys: ["Ctrl", "E"] },
      { label: "Salvar como", keys: ["Ctrl", "S"] },
      { label: "Atalhos", keys: ["Ctrl", "Shift", "/"] },
      { label: "Fechar diálogo", keys: ["Esc"] },
    ],
  },
];

export function ShortcutsDialog() {
  const open = useEligmaStore((state) => state.shortcutsOpen);
  const setOpen = useEligmaStore((state) => state.setShortcutsOpen);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Atalhos do Eligma</DialogTitle>
          <DialogDescription>
            No macOS, use ⌘ no lugar de Ctrl. Os atalhos não disparam enquanto você digita em um campo.
          </DialogDescription>
        </DialogHeader>
        <div className="grid max-h-[60vh] grid-cols-1 gap-4 overflow-auto pr-1 sm:grid-cols-2">
          {GROUPS.map((group) => (
            <section key={group.title}>
              <h3 className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {group.title}
              </h3>
              <div className="space-y-0.5">
                {group.items.map((item) => (
                  <div key={item.label} className="flex items-center justify-between gap-2 border-b border-border/50 py-1">
                    <span className="text-[11px] text-muted-foreground">{item.label}</span>
                    <span className="flex shrink-0 items-center gap-0.5">
                      {item.keys.map((key) => (
                        <kbd
                          key={key}
                          className="border border-border bg-muted px-1 py-0.5 text-[9px] font-medium text-foreground"
                        >
                          {key}
                        </kbd>
                      ))}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
