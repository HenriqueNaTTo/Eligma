import { useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Circle,
  Component,
  Eye,
  EyeOff,
  Frame,
  Hexagon,
  Image as ImageIcon,
  Layers,
  Lock,
  Minus,
  PenTool,
  Square,
  Type,
  Unlock,
  Box,
} from "lucide-react";
import { useEligmaStore, useActivePage } from "@/core/store";
import type { NodeType, SceneNode } from "@/core/domain/types";
import { cn } from "@/lib/utils";

const ICONS: Record<NodeType, typeof Square> = {
  frame: Frame,
  group: Layers,
  rect: Square,
  ellipse: Circle,
  line: Minus,
  polygon: Hexagon,
  path: PenTool,
  text: Type,
  image: ImageIcon,
  instance: Box,
};

export function LayersPanel() {
  const page = useActivePage();
  const selection = useEligmaStore((state) => state.selection);
  const setSelection = useEligmaStore((state) => state.setSelection);
  const toggleSelection = useEligmaStore((state) => state.toggleSelection);
  const updateNode = useEligmaStore((state) => state.updateNode);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [renaming, setRenaming] = useState<string | null>(null);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    setExpanded(new Set(page.rootIds));
    // Expande os frames raiz apenas ao trocar de página; edições não devem
    // fechar a árvore que o usuário abriu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page.id]);

  const orderedRoots = useMemo(() => [...page.rootIds].reverse(), [page.rootIds]);

  const toggleExpanded = (id: string) => {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const renderRow = (id: string, depth: number): React.ReactNode => {
    const node = page.nodes[id];
    if (!node) return null;
    const Icon = ICONS[node.type] ?? Square;
    const isSelected = selection.includes(id);
    const hasChildren = node.children.length > 0;
    const isExpanded = expanded.has(id);
    return (
      <div key={id}>
        <div
          role="treeitem"
          aria-selected={isSelected}
          tabIndex={0}
          className={cn(
            "group/layer flex h-6 cursor-default items-center gap-1 px-1 text-[11px]",
            isSelected ? "bg-primary/15 text-foreground" : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
          )}
          style={{ paddingLeft: 4 + depth * 11 }}
          onClick={(event) => {
            if (event.shiftKey) toggleSelection(id);
            else setSelection([id]);
          }}
          onDoubleClick={() => {
            setRenaming(id);
            setDraft(node.name);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              setRenaming(id);
              setDraft(node.name);
            }
          }}
        >
          <button
            type="button"
            className={cn("grid h-4 w-4 shrink-0 place-items-center", !hasChildren && "invisible")}
            onClick={(event) => {
              event.stopPropagation();
              toggleExpanded(id);
            }}
            aria-label={isExpanded ? "Recolher" : "Expandir"}
          >
            {isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
          </button>
          <Icon className={cn("h-3 w-3 shrink-0", node.isComponent && "text-primary")} />
          {renaming === id ? (
            <input
              autoFocus
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onBlur={() => {
                updateNode(id, { name: draft.trim() || node.name });
                setRenaming(null);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") event.currentTarget.blur();
                if (event.key === "Escape") setRenaming(null);
              }}
              className="h-5 min-w-0 flex-1 border border-primary bg-background px-1 text-[11px] text-foreground outline-none"
            />
          ) : (
            <span className="min-w-0 flex-1 truncate">{node.name}</span>
          )}
          <button
            type="button"
            className="grid h-4 w-4 shrink-0 place-items-center opacity-0 hover:text-foreground group-hover/layer:opacity-100"
            onClick={(event) => {
              event.stopPropagation();
              updateNode(id, { visible: !node.visible });
            }}
            aria-label={node.visible ? "Ocultar" : "Mostrar"}
          >
            {node.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
          </button>
          <button
            type="button"
            className="grid h-4 w-4 shrink-0 place-items-center opacity-0 hover:text-foreground group-hover/layer:opacity-100"
            onClick={(event) => {
              event.stopPropagation();
              updateNode(id, { locked: !node.locked });
            }}
            aria-label={node.locked ? "Desbloquear" : "Bloquear"}
          >
            {node.locked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
          </button>
        </div>
        {isExpanded
          ? [...node.children].reverse().map((childId) => renderRow(childId, depth + 1))
          : null}
      </div>
    );
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-7 items-center justify-between border-b border-border px-2">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Camadas · {Object.keys(page.nodes).length}
        </span>
        {selection.length > 0 ? (
          <span className="text-[9px] text-muted-foreground">{selection.length} selecionada(s)</span>
        ) : null}
      </div>
      <div className="min-h-0 flex-1 overflow-auto py-1 scrollbar-thin">
        {orderedRoots.length === 0 ? (
          <p className="px-3 py-4 text-[11px] text-muted-foreground">
            Nenhuma camada. Desenhe um frame ou use um template.
          </p>
        ) : (
          orderedRoots.map((id) => renderRow(id, 0))
        )}
      </div>
    </div>
  );
}

export function layerIconFor(node: SceneNode): typeof Square {
  return ICONS[node.type] ?? Square;
}

export function LayerBadge({ node }: { node: SceneNode }) {
  return (
    <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
      {node.isComponent ? <Component className="h-3 w-3 text-primary" /> : null}
      {node.type}
    </span>
  );
}
