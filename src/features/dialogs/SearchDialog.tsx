import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Component, Download, FileText, LayoutTemplate, Palette, Search, Settings, Type } from "lucide-react";
import { useEligmaStore } from "@/core/store";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface Result {
  id: string;
  label: string;
  hint: string;
  icon: typeof Search;
  run: () => void;
}

export function SearchDialog() {
  const open = useEligmaStore((state) => state.searchOpen);
  const setOpen = useEligmaStore((state) => state.setSearchOpen);
  const doc = useEligmaStore((state) => state.doc);
  const setActivePage = useEligmaStore((state) => state.setActivePage);
  const setSelection = useEligmaStore((state) => state.setSelection);
  const setTemplatesOpen = useEligmaStore((state) => state.setTemplatesOpen);
  const setExportOpen = useEligmaStore((state) => state.setExportOpen);
  const setSettingsOpen = useEligmaStore((state) => state.setSettingsOpen);
  const setShortcutsOpen = useEligmaStore((state) => state.setShortcutsOpen);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  const results = useMemo<Result[]>(() => {
    const normalized = query.trim().toLowerCase();
    const actions: Result[] = [
      {
        id: "templates",
        label: "Abrir templates",
        hint: "Ação",
        icon: LayoutTemplate,
        run: () => {
          setTemplatesOpen(true);
          setOpen(false);
        },
      },
      {
        id: "export",
        label: "Exportar frame",
        hint: "Ação · Ctrl+E",
        icon: Download,
        run: () => {
          setExportOpen(true);
          setOpen(false);
        },
      },
      {
        id: "shortcuts",
        label: "Ver atalhos",
        hint: "Ação",
        icon: FileText,
        run: () => {
          setShortcutsOpen(true);
          setOpen(false);
        },
      },
      {
        id: "settings",
        label: "Configurações",
        hint: "Ação",
        icon: Settings,
        run: () => {
          setSettingsOpen(true);
          setOpen(false);
        },
      },
    ];
    if (!normalized) return actions;

    const nodes: Result[] = [];
    for (const page of doc.pages) {
      for (const node of Object.values(page.nodes)) {
        const haystack = `${node.name} ${node.text?.content ?? ""}`.toLowerCase();
        if (!haystack.includes(normalized)) continue;
        nodes.push({
          id: node.id,
          label: node.name,
          hint: `${page.name} · ${node.type}`,
          icon: node.type === "text" ? Type : node.isComponent ? Component : Palette,
          run: () => {
            setActivePage(page.id);
            setSelection([node.id]);
            setOpen(false);
          },
        });
      }
    }
    return [...nodes.slice(0, 30), ...actions.filter((action) => action.label.toLowerCase().includes(normalized))];
  }, [doc, query, setActivePage, setExportOpen, setOpen, setSelection, setSettingsOpen, setShortcutsOpen, setTemplatesOpen]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-lg gap-0 p-0">
        <DialogTitle className="sr-only">Busca global</DialogTitle>
        <div className="flex items-center gap-2 border-b border-border px-3">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && results[0]) {
                event.preventDefault();
                results[0].run();
              }
              if (event.key === "Escape") setOpen(false);
            }}
            placeholder="Buscar camadas, textos, páginas e ações…"
            className="h-11 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
          <kbd className="border border-border bg-muted px-1 py-0.5 text-[9px] text-muted-foreground">Esc</kbd>
        </div>
        <div className="max-h-[320px] overflow-auto p-1 scrollbar-thin">
          {results.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-muted-foreground">Nada encontrado.</p>
          ) : (
            results.map((result) => {
              const Icon = result.icon;
              return (
                <button
                  key={result.id}
                  type="button"
                  onClick={result.run}
                  className="flex w-full items-center gap-2 px-2 py-2 text-left text-xs hover:bg-accent"
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1 truncate">{result.label}</span>
                  <span className="shrink-0 text-[9px] text-muted-foreground">{result.hint}</span>
                  <ArrowRight className={cn("h-3 w-3 shrink-0 text-muted-foreground")} />
                </button>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
