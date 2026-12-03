import { useMemo } from "react";
import { pageBounds } from "@/core/domain/scene";
import type { Page, Viewport } from "@/core/domain/types";
import { cn } from "@/lib/utils";

const WIDTH = 176;
const HEIGHT = 112;

export function Minimap({
  page,
  viewport,
  size,
  onNavigate,
}: {
  page: Page;
  viewport: Viewport;
  size: { width: number; height: number };
  onNavigate: (world: { x: number; y: number }) => void;
}) {
  const model = useMemo(() => {
    const bounds = pageBounds(page);
    if (!bounds || bounds.width <= 0 || bounds.height <= 0) {
      return { scale: 1, offsetX: 0, offsetY: 0, frames: [] as { id: string; x: number; y: number; width: number; height: number; color: string }[] };
    }
    const scale = Math.min(WIDTH / bounds.width, HEIGHT / bounds.height) * 0.86;
    const offsetX = (WIDTH - bounds.width * scale) / 2 - bounds.x * scale;
    const offsetY = (HEIGHT - bounds.height * scale) / 2 - bounds.y * scale;
    const frames = page.rootIds
      .map((id) => page.nodes[id])
      .filter(Boolean)
      .map((node) => ({
        id: node.id,
        x: node.x * scale + offsetX,
        y: node.y * scale + offsetY,
        width: Math.max(2, node.width * scale),
        height: Math.max(2, node.height * scale),
        color: node.fills.find((paint) => paint.visible)?.color ?? "#2a2f3a",
      }));
    return { scale, offsetX, offsetY, frames };
  }, [page]);

  const viewRect = {
    x: (-viewport.x / viewport.zoom) * model.scale + model.offsetX,
    y: (-viewport.y / viewport.zoom) * model.scale + model.offsetY,
    width: (size.width / viewport.zoom) * model.scale,
    height: (size.height / viewport.zoom) * model.scale,
  };

  return (
    <div className="absolute bottom-3 right-3 z-30 overflow-hidden rounded-sm border border-border bg-popover/90 shadow-panel backdrop-blur">
      <div className="flex items-center justify-between border-b border-border px-2 py-1">
        <span className="text-[9px] font-semibold uppercase tracking-widest text-muted-foreground">Mapa</span>
        <span className="text-[9px] tabular-nums text-muted-foreground">{page.rootIds.length} frames</span>
      </div>
      <div
        className="relative cursor-crosshair"
        style={{ width: WIDTH, height: HEIGHT }}
        onPointerDown={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          const x = event.clientX - rect.left;
          const y = event.clientY - rect.top;
          onNavigate({
            x: (x - model.offsetX) / model.scale,
            y: (y - model.offsetY) / model.scale,
          });
        }}
      >
        <div className="absolute inset-0 opacity-60 [background-image:radial-gradient(hsl(var(--canvas-dot))_1px,transparent_1px)] [background-size:8px_8px]" />
        {model.frames.map((frame) => (
          <div
            key={frame.id}
            className={cn("absolute border border-border/70")}
            style={{
              left: frame.x,
              top: frame.y,
              width: frame.width,
              height: frame.height,
              backgroundColor: frame.color,
              opacity: 0.7,
            }}
          />
        ))}
        <div
          className="absolute border border-primary/90 bg-primary/10"
          style={{
            left: viewRect.x,
            top: viewRect.y,
            width: Math.max(4, viewRect.width),
            height: Math.max(4, viewRect.height),
          }}
        />
      </div>
    </div>
  );
}
