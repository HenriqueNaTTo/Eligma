import { Check, CloudOff, Loader2, TriangleAlert } from "lucide-react";
import { useEligmaStore } from "@/core/store";
import { timeAgo } from "@/lib/utils";

export function SaveIndicator() {
  const saveState = useEligmaStore((state) => state.saveState);
  const lastSavedAt = useEligmaStore((state) => state.lastSavedAt);
  const autosave = useEligmaStore((state) => state.settings.autosave);

  if (saveState === "saving") {
    return (
      <span className="flex items-center gap-1 text-[9px] text-muted-foreground">
        <Loader2 className="h-2.5 w-2.5 animate-spin" /> salvando
      </span>
    );
  }
  if (saveState === "error") {
    return (
      <span className="flex items-center gap-1 text-[9px] text-destructive">
        <TriangleAlert className="h-2.5 w-2.5" /> erro ao salvar
      </span>
    );
  }
  if (!autosave) {
    return (
      <span className="flex items-center gap-1 text-[9px] text-muted-foreground">
        <CloudOff className="h-2.5 w-2.5" /> autosave desligado
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1 text-[9px] text-muted-foreground">
      <Check className="h-2.5 w-2.5 text-emerald-500" />
      {lastSavedAt ? `salvo ${timeAgo(lastSavedAt)}` : "autosave ativo"}
    </span>
  );
}
