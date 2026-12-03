import { useState } from "react";
import { FilePlus2, Layers, Pencil, Trash2 } from "lucide-react";
import { useEligmaStore } from "@/core/store";
import { Button } from "@/components/ui/button";
import { PromptDialog } from "@/components/feedback/PromptDialog";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { cn } from "@/lib/utils";

export function PagesPanel() {
  const doc = useEligmaStore((state) => state.doc);
  const setActivePage = useEligmaStore((state) => state.setActivePage);
  const addPage = useEligmaStore((state) => state.addPage);
  const renamePage = useEligmaStore((state) => state.renamePage);
  const deletePage = useEligmaStore((state) => state.deletePage);
  const [creating, setCreating] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const renaming = doc.pages.find((page) => page.id === renamingId) ?? null;

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-7 items-center justify-between border-b border-border px-2">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Páginas · {doc.pages.length}
        </span>
        <Button
          variant="ghost"
          size="icon-sm"
          className="h-5 w-5"
          onClick={() => setCreating(true)}
          aria-label="Nova página"
        >
          <FilePlus2 className="h-3.5 w-3.5" />
        </Button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-1 scrollbar-thin">
        {doc.pages.map((page) => {
          const active = page.id === doc.activePageId;
          return (
            <div
              key={page.id}
              className={cn(
                "group/page flex h-8 items-center gap-1.5 px-2 text-[11px]",
                active ? "bg-primary/15 text-foreground" : "text-muted-foreground hover:bg-accent/60",
              )}
              onClick={() => setActivePage(page.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === "Enter") setActivePage(page.id);
              }}
            >
              <Layers className={cn("h-3 w-3 shrink-0", active ? "text-primary" : "")} />
              <span className="min-w-0 flex-1 truncate">{page.name}</span>
              <span className="text-[9px] tabular-nums text-muted-foreground">
                {Object.keys(page.nodes).length}
              </span>
              <button
                type="button"
                className="grid h-4 w-4 place-items-center opacity-0 hover:text-foreground group-hover/page:opacity-100"
                onClick={(event) => {
                  event.stopPropagation();
                  setRenamingId(page.id);
                }}
                aria-label="Renomear página"
              >
                <Pencil className="h-3 w-3" />
              </button>
              <button
                type="button"
                className="grid h-4 w-4 place-items-center opacity-0 hover:text-destructive group-hover/page:opacity-100"
                onClick={(event) => {
                  event.stopPropagation();
                  setDeletingId(page.id);
                }}
                aria-label="Excluir página"
                disabled={doc.pages.length <= 1}
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          );
        })}
      </div>

      <PromptDialog
        open={creating}
        onOpenChange={setCreating}
        title="Nova página"
        label="Nome"
        defaultValue={`Página ${doc.pages.length + 1}`}
        onSubmit={(value) => addPage(value)}
      />
      <PromptDialog
        open={Boolean(renamingId)}
        onOpenChange={(open) => {
          if (!open) setRenamingId(null);
        }}
        title="Renomear página"
        label="Nome"
        defaultValue={renaming?.name ?? ""}
        onSubmit={(value) => {
          if (renamingId) renamePage(renamingId, value);
        }}
      />
      <ConfirmDialog
        open={Boolean(deletingId)}
        onOpenChange={(open) => {
          if (!open) setDeletingId(null);
        }}
        title="Excluir esta página?"
        description="Todos os frames e camadas desta página serão removidos. Use Ctrl+Z para desfazer."
        confirmLabel="Excluir página"
        destructive
        onConfirm={() => {
          if (deletingId) deletePage(deletingId);
        }}
      />
    </div>
  );
}
