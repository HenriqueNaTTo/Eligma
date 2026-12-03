import { useEffect, useState } from "react";
import {
  Circle,
  Download,
  FolderOpen,
  Frame,
  Hand,
  Hexagon,
  History,
  Image as ImageIcon,
  Keyboard,
  LayoutTemplate,
  Minus,
  Moon,
  MousePointer2,
  PenTool,
  Redo2,
  Save,
  Search,
  Settings,
  Square,
  Sun,
  Type,
  Undo2,
} from "lucide-react";
import { toast } from "sonner";
import { activePageOf, useEligmaStore } from "@/core/store";
import { persistenceService } from "@/core/persistence/service";
import { AppMark } from "@/components/brand/AppMark";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { SaveIndicator } from "./SaveIndicator";
import type { ProjectMode, ToolId } from "@/core/domain/types";
import { cn } from "@/lib/utils";

const TOOLS: { id: ToolId; label: string; shortcut: string; icon: typeof MousePointer2 }[] = [
  { id: "select", label: "Selecionar", shortcut: "V", icon: MousePointer2 },
  { id: "frame", label: "Frame", shortcut: "F", icon: Frame },
  { id: "rect", label: "Retângulo", shortcut: "R", icon: Square },
  { id: "ellipse", label: "Elipse", shortcut: "O", icon: Circle },
  { id: "line", label: "Linha", shortcut: "L", icon: Minus },
  { id: "polygon", label: "Polígono", shortcut: "Y", icon: Hexagon },
  { id: "path", label: "Caminho", shortcut: "P", icon: PenTool },
  { id: "text", label: "Texto", shortcut: "T", icon: Type },
  { id: "image", label: "Imagem", shortcut: "I", icon: ImageIcon },
  { id: "hand", label: "Mover tela", shortcut: "H", icon: Hand },
];

const MODES: { id: ProjectMode; label: string }[] = [
  { id: "web", label: "Web" },
  { id: "game", label: "Jogo" },
  { id: "free", label: "Livre" },
];

export function TopBar() {
  const doc = useEligmaStore((state) => state.doc);
  const tool = useEligmaStore((state) => state.tool);
  const settings = useEligmaStore((state) => state.settings);
  const setTool = useEligmaStore((state) => state.setTool);
  const undo = useEligmaStore((state) => state.undo);
  const redo = useEligmaStore((state) => state.redo);
  const canUndo = useEligmaStore((state) => state.past.length > 0);
  const canRedo = useEligmaStore((state) => state.future.length > 0);
  const setDocumentName = useEligmaStore((state) => state.setDocumentName);
  const setProjectMode = useEligmaStore((state) => state.setProjectMode);
  const setSearchOpen = useEligmaStore((state) => state.setSearchOpen);
  const setTemplatesOpen = useEligmaStore((state) => state.setTemplatesOpen);
  const setExportOpen = useEligmaStore((state) => state.setExportOpen);
  const setSettingsOpen = useEligmaStore((state) => state.setSettingsOpen);
  const setShortcutsOpen = useEligmaStore((state) => state.setShortcutsOpen);
  const setBackupsOpen = useEligmaStore((state) => state.setBackupsOpen);
  const setPreview = useEligmaStore((state) => state.setPreview);
  const updateSettings = useEligmaStore((state) => state.updateSettings);
  const resetDocument = useEligmaStore((state) => state.resetDocument);
  const [name, setName] = useState(doc.name);
  const [confirmNew, setConfirmNew] = useState(false);

  useEffect(() => setName(doc.name), [doc.name]);

  const toggleTheme = () => {
    const isDark = document.documentElement.classList.contains("dark");
    updateSettings({ theme: isDark ? "light" : "dark" });
  };

  const openPreview = () => {
    const page = activePageOf(doc);
    const frame = page.rootIds.map((id) => page.nodes[id]).find((node) => node?.type === "frame");
    if (!frame) {
      toast.error("Crie um frame para visualizar o protótipo");
      return;
    }
    setPreview(frame.id);
  };

  const openFile = async () => {
    try {
      const opened = await persistenceService.openFile();
      if (opened) toast.success(`Projeto "${opened.name}" aberto`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível abrir o arquivo");
    }
  };

  const saveAs = async () => {
    try {
      const path = await persistenceService.saveAs(doc);
      if (path) toast.success("Projeto salvo");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível salvar");
    }
  };

  const isDark =
    typeof document !== "undefined" && document.documentElement.classList.contains("dark");

  return (
    <header
      className="flex h-11 shrink-0 items-center gap-1 border-b border-border bg-background px-2"
      data-tauri-drag-region
    >
      <div className="flex min-w-0 items-center gap-2 pr-1">
        <div className="grid h-7 w-7 shrink-0 place-items-center border border-border bg-card text-foreground">
          <AppMark className="h-4 w-4" />
        </div>
        <div className="hidden min-w-0 flex-col leading-none sm:flex">
          <div className="flex items-center gap-1.5">
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              onBlur={() => {
                if (name.trim() && name !== doc.name) setDocumentName(name);
                else setName(doc.name);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") event.currentTarget.blur();
                if (event.key === "Escape") {
                  setName(doc.name);
                  event.currentTarget.blur();
                }
              }}
              className="h-5 w-[168px] min-w-0 border border-transparent bg-transparent px-1 text-[12.5px] font-semibold text-foreground outline-none hover:border-border focus:border-primary"
              aria-label="Nome do projeto"
            />
            <select
              value={doc.mode}
              onChange={(event) => setProjectMode(event.target.value as ProjectMode)}
              className="h-5 border border-border bg-background px-0.5 text-[9px] font-medium uppercase tracking-wide text-muted-foreground outline-none"
              aria-label="Modo do projeto"
            >
              {MODES.map((mode) => (
                <option key={mode.id} value={mode.id}>
                  {mode.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-1 pl-1">
            <SaveIndicator />
          </div>
        </div>
      </div>

      <div className="mx-1 h-6 w-px bg-border" />

      <div className="flex items-center gap-0.5">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={undo}
              disabled={!canUndo}
              aria-label="Desfazer"
            >
              <Undo2 className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Desfazer (Ctrl+Z)</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={redo}
              disabled={!canRedo}
              aria-label="Refazer"
            >
              <Redo2 className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Refazer (Ctrl+Shift+Z)</TooltipContent>
        </Tooltip>
      </div>

      <div className="mx-1 h-6 w-px bg-border" />

      <div className="flex items-center gap-0.5 overflow-x-auto scrollbar-thin">
        {TOOLS.map((item) => {
          const Icon = item.icon;
          const active = tool === item.id;
          return (
            <Tooltip key={item.id}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => setTool(item.id)}
                  className={cn(
                    "grid h-7 w-7 shrink-0 place-items-center border",
                    active
                      ? "border-primary/50 bg-primary/15 text-foreground"
                      : "border-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
                  )}
                  aria-label={item.label}
                  aria-pressed={active}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent>
                {item.label} ({item.shortcut})
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>

      <div className="min-w-2 flex-1" />

      <div className="flex shrink-0 items-center gap-0.5">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" onClick={() => setTemplatesOpen(true)} aria-label="Templates">
              <LayoutTemplate className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Templates</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" onClick={() => setSearchOpen(true)} aria-label="Busca">
              <Search className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Busca global (Ctrl+K)</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" onClick={openPreview} aria-label="Visualizar">
              <Frame className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Preview do protótipo (Ctrl+Enter)</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" onClick={() => setExportOpen(true)} aria-label="Exportar">
              <Download className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Exportar (Ctrl+E)</TooltipContent>
        </Tooltip>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label="Arquivo">
              <Save className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>Arquivo</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => setConfirmNew(true)}>Novo projeto</DropdownMenuItem>
            <DropdownMenuItem onClick={() => void openFile()}>
              <FolderOpen /> Abrir .eligma
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => void saveAs()}>
              <Save /> Salvar como…
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setBackupsOpen(true)}>
              <History /> Backups
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setShortcutsOpen(true)}>
              <Keyboard /> Atalhos
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setSettingsOpen(true)}>
              <Settings /> Configurações
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" onClick={toggleTheme} aria-label="Alternar tema">
              {isDark || settings.theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
          </TooltipTrigger>
          <TooltipContent>Alternar tema (Ctrl+Shift+L)</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" onClick={() => setSettingsOpen(true)} aria-label="Configurações">
              <Settings className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Configurações</TooltipContent>
        </Tooltip>
      </div>

      <ConfirmDialog
        open={confirmNew}
        onOpenChange={setConfirmNew}
        title="Começar um projeto novo?"
        description="O projeto atual continua no autosave até você criar ou salvar outro. Você pode desfazer com Ctrl+Z."
        confirmLabel="Novo projeto"
        destructive
        onConfirm={() => {
          resetDocument();
          toast.success("Novo projeto criado");
        }}
      />
    </header>
  );
}
