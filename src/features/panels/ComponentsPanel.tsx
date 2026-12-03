import { Box, Component, MousePointer2, Plus, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useEligmaStore, useActivePage } from "@/core/store";
import {
  componentInstanceCount,
  createInstanceNode,
  listComponents,
  registerComponent,
} from "@/core/domain/components";
import { appendNode } from "@/core/domain/scene";
import { fromViewport } from "@/core/domain/geometry";
import { Button } from "@/components/ui/button";

export function ComponentsPanel() {
  const doc = useEligmaStore((state) => state.doc);
  const viewport = useEligmaStore((state) => state.viewport);
  const selection = useEligmaStore((state) => state.selection);
  const page = useActivePage();
  const updateDoc = useEligmaStore((state) => state.updateDoc);
  const setSelection = useEligmaStore((state) => state.setSelection);
  const setActivePage = useEligmaStore((state) => state.setActivePage);
  const setLeftTab = useEligmaStore((state) => state.setLeftTab);

  const components = listComponents(doc);
  const selectedFrame = selection.length === 1 ? page.nodes[selection[0]] : null;

  const createComponent = () => {
    if (!selectedFrame || selectedFrame.type !== "frame") {
      toast.error("Selecione um frame para criar um componente");
      return;
    }
    let componentId: string | null = null;
    updateDoc((draft) => {
      componentId = registerComponent(draft, selectedFrame.id);
    });
    if (componentId) {
      toast.success("Componente criado");
      setLeftTab("components");
    }
  };

  const instantiate = (componentId: string) => {
    const world = fromViewport(viewport, { x: 360, y: 260 });
    const node = createInstanceNode(doc, componentId, world.x, world.y);
    if (!node) return;
    updateDoc((draft) => {
      appendNode(draft.pages.find((item) => item.id === draft.activePageId) ?? draft.pages[0], node, null);
    });
    setSelection([node.id]);
  };

  const selectSource = (nodeId: string, pageId: string) => {
    setActivePage(pageId);
    setSelection([nodeId]);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-7 items-center justify-between border-b border-border px-2">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Componentes · {components.length}
        </span>
        <Button
          variant="ghost"
          size="icon-sm"
          className="h-5 w-5"
          onClick={() => setLeftTab("tokens")}
          aria-label="Tokens"
        >
          <Sparkles className="h-3.5 w-3.5" />
        </Button>
      </div>
      <div className="border-b border-border p-2">
        <Button
          variant="outline"
          size="sm"
          className="h-7 w-full justify-start gap-1.5 text-[11px]"
          onClick={createComponent}
        >
          <Component className="h-3.5 w-3.5" />
          Criar componente do frame
        </Button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-1 scrollbar-thin">
        {components.length === 0 ? (
          <p className="px-2 py-4 text-[11px] leading-relaxed text-muted-foreground">
            Nenhum componente ainda. Selecione um frame e clique em “Criar componente” para
            transformá-lo em um símbolo reutilizável.
          </p>
        ) : (
          components.map((entry) => {
            const sourcePage = doc.pages.find((item) => item.id === entry.pageId);
            const source = sourcePage?.nodes[entry.nodeId];
            const count = componentInstanceCount(doc, entry.id);
            return (
              <div
                key={entry.id}
                className="group/component mb-1 border border-transparent px-2 py-1.5 hover:border-border hover:bg-accent/40"
              >
                <div className="flex items-center gap-1.5">
                  <Component className="h-3.5 w-3.5 shrink-0 text-primary" />
                  <span className="min-w-0 flex-1 truncate text-[11px]">{entry.name}</span>
                  <span className="text-[9px] text-muted-foreground">{count}×</span>
                </div>
                <div className="mt-1 flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 flex-1 justify-start gap-1 px-1 text-[10px] text-muted-foreground"
                    onClick={() => selectSource(entry.nodeId, entry.pageId)}
                  >
                    <MousePointer2 className="h-3 w-3" />
                    Editar
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 flex-1 justify-start gap-1 px-1 text-[10px] text-muted-foreground"
                    onClick={() => instantiate(entry.id)}
                  >
                    <Plus className="h-3 w-3" />
                    Instância
                  </Button>
                </div>
                {source ? (
                  <p className="mt-0.5 truncate text-[9px] text-muted-foreground">
                    {source.width}×{source.height} · {sourcePage?.name}
                  </p>
                ) : null}
              </div>
            );
          })
        )}
      </div>
      <p className="border-t border-border px-2 py-1.5 text-[9px] leading-relaxed text-muted-foreground">
        <Box className="mr-1 inline h-3 w-3" />
        Instâncias compartilham a estrutura do componente; overrides de texto e cor ficam por instância.
      </p>
    </div>
  );
}
