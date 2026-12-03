import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Monitor, X, ZoomIn } from "lucide-react";
import { toast } from "sonner";
import { useEligmaStore } from "@/core/store";
import { hitTestNode } from "@/core/domain/geometry";
import type { EligmaDocument, SceneNode } from "@/core/domain/types";
import { NodeView } from "@/features/editor/NodeView";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PreviewTarget {
  pageId: string;
  frameId: string;
}

function findFrame(doc: EligmaDocument, frameId: string): { pageId: string; frame: SceneNode } | null {
  for (const page of doc.pages) {
    const frame = page.nodes[frameId];
    if (frame) return { pageId: page.id, frame };
  }
  return null;
}

export function Preview() {
  const frameId = useEligmaStore((state) => state.previewFrameId);
  const setPreview = useEligmaStore((state) => state.setPreview);
  const doc = useEligmaStore((state) => state.doc);
  const [current, setCurrent] = useState<PreviewTarget | null>(null);
  const [history, setHistory] = useState<PreviewTarget[]>([]);
  const [fit, setFit] = useState(true);
  const [windowSize, setWindowSize] = useState({ width: window.innerWidth, height: window.innerHeight });

  const frames = useMemo(
    () =>
      doc.pages.flatMap((page) =>
        page.rootIds
          .map((id) => page.nodes[id])
          .filter((node): node is SceneNode => Boolean(node) && node.type === "frame")
          .map((frame) => ({ pageId: page.id, frameId: frame.id, name: frame.name })),
      ),
    [doc.pages],
  );

  useEffect(() => {
    if (!frameId) {
      setCurrent(null);
      setHistory([]);
      return;
    }
    const found = findFrame(doc, frameId);
    if (found) setCurrent({ pageId: found.pageId, frameId });
  }, [doc, frameId]);

  useEffect(() => {
    const onResize = () => setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const resolved = useMemo(() => {
    if (!current) return null;
    const page = doc.pages.find((item) => item.id === current.pageId);
    const frame = page?.nodes[current.frameId];
    if (!page || !frame) return null;
    return { page, frame };
  }, [current, doc]);

  if (!frameId || !resolved) return null;

  const { page, frame } = resolved;
  const fitScale = Math.min(
    (windowSize.width - 80) / frame.width,
    (windowSize.height - 140) / frame.height,
    2,
  );
  const scale = fit ? Math.max(0.05, fitScale) : 1;

  const navigate = (targetId: string) => {
    const target = findFrame(doc, targetId);
    if (!target) return;
    if (current) setHistory((items) => [...items, current]);
    setCurrent({ pageId: target.pageId, frameId: target.frame.id });
    setFit(true);
  };

  const goBack = () => {
    if (history.length === 0) return;
    setCurrent(history[history.length - 1]);
    setHistory(history.slice(0, -1));
  };

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const localX = (event.clientX - rect.left) / scale;
    const localY = (event.clientY - rect.top) / scale;
    const world = { x: frame.x + localX, y: frame.y + localY };
    const interactive = Object.values(page.nodes)
      .filter((node) => node.visible && node.interactions.length > 0)
      .sort((a, b) => a.width * a.height - b.width * b.height);
    for (const node of interactive) {
      if (!hitTestNode(page.nodes, node, world)) continue;
      const interaction = node.interactions[0];
      if (!interaction) continue;
      if (interaction.action === "back") {
        goBack();
      } else if (interaction.targetId) {
        navigate(interaction.targetId);
      } else {
        toast.error("Interação sem destino");
      }
      return;
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-[#08090c]">
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border bg-background/90 px-3">
        <div className="grid h-7 w-7 place-items-center border border-border bg-card">
          <Monitor className="h-3.5 w-3.5 text-primary" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-[12px] font-medium">{frame.name}</p>
          <p className="truncate text-[9px] text-muted-foreground">
            {page.name} · {interactiveCount(page.nodes)} interações
          </p>
        </div>
        <select
          value={current?.frameId ?? ""}
          onChange={(event) => {
            const target = findFrame(doc, event.target.value);
            if (target) {
              if (current) setHistory((items) => [...items, current]);
              setCurrent({ pageId: target.pageId, frameId: target.frame.id });
              setFit(true);
            }
          }}
          className="ml-2 h-7 max-w-[220px] border border-input bg-background px-1.5 text-[10px]"
        >
          {frames.map((item) => (
            <option key={item.frameId} value={item.frameId}>
              {item.name}
            </option>
          ))}
        </select>
        <div className="flex-1" />
        <Button
          variant="ghost"
          size="sm"
          className="h-7 gap-1 text-[10px]"
          onClick={goBack}
          disabled={history.length === 0}
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Voltar
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className={cn("h-7 gap-1 text-[10px]", fit && "text-primary")}
          onClick={() => setFit(true)}
        >
          <ZoomIn className="h-3.5 w-3.5" /> Ajustar
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className={cn("h-7 gap-1 text-[10px]", !fit && "text-primary")}
          onClick={() => setFit(false)}
        >
          100%
        </Button>
        <Button variant="ghost" size="icon-sm" className="h-7 w-7" onClick={() => setPreview(null)} aria-label="Fechar preview">
          <X className="h-4 w-4" />
        </Button>
      </header>

      <main className="relative min-h-0 flex-1 overflow-auto p-8">
        <div className="flex min-h-full items-center justify-center">
          <div
            key={current?.frameId}
            className="relative animate-fade-in shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]"
            style={{ width: frame.width * scale, height: frame.height * scale }}
            onClick={handleClick}
          >
            <div
              className="relative overflow-hidden"
              style={{
                width: frame.width,
                height: frame.height,
                transform: `scale(${scale})`,
                transformOrigin: "0 0",
                backgroundColor: page.background,
              }}
            >
              <div style={{ position: "absolute", left: -frame.x, top: -frame.y }}>
                <NodeView nodes={page.nodes} node={frame} doc={doc} assets={doc.assets} exporting />
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="flex h-8 shrink-0 items-center gap-3 border-t border-border bg-background/90 px-3 text-[9px] text-muted-foreground">
        <span>Escala {Math.round(scale * 100)}%</span>
        <span className="text-border">|</span>
        <span>{frame.width} × {frame.height}</span>
        <div className="flex-1" />
        <span>Clique nos elementos com protótipo · Esc para fechar</span>
      </footer>
    </div>
  );
}

function interactiveCount(nodes: Record<string, SceneNode>): number {
  return Object.values(nodes).filter((node) => node.interactions.length > 0).length;
}
