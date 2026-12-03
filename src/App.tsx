import { useEffect, useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { Toaster } from "sonner";
import { bootstrapApplication } from "@/core/bootstrap";
import { useEligmaStore } from "@/core/store";
import { AppMark } from "@/components/brand/AppMark";
import { ErrorBoundary } from "@/components/feedback/ErrorBoundary";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { TopBar } from "@/features/shell/TopBar";
import { LeftPanel } from "@/features/shell/LeftPanel";
import { StatusBar } from "@/features/shell/StatusBar";
import { Dialogs } from "@/features/shell/Dialogs";
import { EditorStage } from "@/features/editor/EditorStage";
import { Inspector } from "@/features/inspector/Inspector";
import { Preview } from "@/features/prototype/Preview";
import { useTheme } from "@/features/theme/useTheme";
import { useAppHotkeys } from "@/features/hotkeys/useHotkeys";

let bootstrapped = false;

export default function App() {
  const hydrated = useEligmaStore((state) => state.hydrated);
  const [bootError, setBootError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  useTheme();
  useAppHotkeys();

  useEffect(() => {
    if (bootstrapped) return;
    bootstrapped = true;
    void bootstrapApplication().catch((error: unknown) => {
      console.error(error);
      setBootError(error instanceof Error ? error.message : "Falha ao iniciar o Eligma");
    });
  }, [attempt]);

  if (!hydrated) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center gap-4 bg-background">
        <div className="grid h-14 w-14 place-items-center border border-border bg-card text-foreground shadow-lg">
          <AppMark className="h-7 w-7" />
        </div>
        <div className="text-center">
          <p className="text-sm font-semibold tracking-tight">Eligma</p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Interfaces para jogos e web · local-first
          </p>
        </div>
        {bootError ? (
          <div className="flex max-w-sm flex-col items-center gap-2">
            <p className="text-center text-[11px] text-destructive">{bootError}</p>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                bootstrapped = false;
                setBootError(null);
                setAttempt((value) => value + 1);
              }}
            >
              <RefreshCw className="h-3.5 w-3.5" /> Tentar novamente
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Carregando dados locais…
          </div>
        )}
      </div>
    );
  }

  return (
    <TooltipProvider delayDuration={260}>
      <ErrorBoundary>
        <div className="flex h-screen w-screen flex-col overflow-hidden bg-background">
          <TopBar />
          <div className="flex min-h-0 flex-1">
            <LeftPanel />
            <main className="relative min-w-0 flex-1">
              <EditorStage />
            </main>
            <Inspector />
          </div>
          <StatusBar />
        </div>
        <Preview />
        <Dialogs />
        <Toaster position="bottom-right" closeButton richColors theme="system" />
      </ErrorBoundary>
    </TooltipProvider>
  );
}
