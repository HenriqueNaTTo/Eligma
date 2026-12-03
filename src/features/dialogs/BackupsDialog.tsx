import { useEffect, useState } from "react";
import { Archive, History, Loader2, Plus, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useEligmaStore } from "@/core/store";
import { persistenceService } from "@/core/persistence/service";
import type { BackupRow } from "@/core/persistence/tauri";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/utils";

export function BackupsDialog() {
  const open = useEligmaStore((state) => state.backupsOpen);
  const setOpen = useEligmaStore((state) => state.setBackupsOpen);
  const [rows, setRows] = useState<BackupRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    void persistenceService
      .listBackups()
      .then(setRows)
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, [open]);

  const create = async () => {
    setBusy(true);
    try {
      const row = await persistenceService.createBackup("Manual");
      if (row) {
        setRows((current) => [row, ...current]);
        toast.success("Backup criado");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Falha ao criar backup");
    } finally {
      setBusy(false);
    }
  };

  const restore = async (id: string) => {
    setBusy(true);
    try {
      const doc = await persistenceService.restoreBackup(id);
      if (doc) {
        setOpen(false);
        toast.success("Backup restaurado");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Falha ao restaurar backup");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    try {
      await persistenceService.deleteBackup(id);
      setRows((current) => current.filter((row) => row.id !== id));
      toast.success("Backup removido");
    } catch {
      toast.error("Falha ao remover backup");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Backups</DialogTitle>
          <DialogDescription>
            Versões locais do documento. Os backups automáticos são criados a cada 20 autosaves.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <Archive className="h-3 w-3" /> {rows.length} versão{rows.length === 1 ? "" : "es"}
          </span>
          <Button variant="outline" size="sm" className="h-7 gap-1 text-[10px]" onClick={() => void create()} disabled={busy}>
            {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3" />}
            Criar backup
          </Button>
        </div>

        <div className="max-h-[300px] overflow-auto border border-border">
          {loading ? (
            <div className="flex items-center justify-center gap-1 py-8 text-[11px] text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> carregando…
            </div>
          ) : rows.length === 0 ? (
            <div className="flex flex-col items-center gap-1 py-10 text-center text-[11px] text-muted-foreground">
              <History className="h-4 w-4" />
              Nenhum backup ainda.
              <span className="text-[9px]">Crie um manual antes de uma mudança grande.</span>
            </div>
          ) : (
            rows.map((row) => (
              <div key={row.id} className="flex items-center gap-2 border-b border-border px-2 py-1.5 last:border-b-0">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px]">{row.label}</p>
                  <p className="text-[9px] text-muted-foreground">
                    {formatDateTime(row.createdAt)} · {(row.size / 1024).toFixed(0)} KB
                  </p>
                </div>
                <button
                  type="button"
                  className="grid h-6 w-6 place-items-center text-muted-foreground hover:text-foreground"
                  onClick={() => void restore(row.id)}
                  disabled={busy}
                  title="Restaurar"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  className="grid h-6 w-6 place-items-center text-muted-foreground hover:text-destructive"
                  onClick={() => void remove(row.id)}
                  disabled={busy}
                  title="Excluir"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
