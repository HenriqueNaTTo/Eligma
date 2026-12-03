import type { Viewport } from "@/core/domain/types";

function chooseStep(zoom: number): number {
  let step = 100;
  while (step * zoom < 52) step *= 2;
  while (step * zoom > 240 && step > 10) step /= 2;
  return step;
}

export function Rulers({ viewport, size }: { viewport: Viewport; size: { width: number; height: number } }) {
  const step = chooseStep(viewport.zoom);
  const startX = Math.floor(-viewport.x / viewport.zoom / step) * step;
  const startY = Math.floor(-viewport.y / viewport.zoom / step) * step;
  const countX = Math.ceil(size.width / (step * viewport.zoom)) + 2;
  const countY = Math.ceil(size.height / (step * viewport.zoom)) + 2;

  return (
    <div className="pointer-events-none absolute inset-0 z-30 select-none">
      <div className="absolute left-0 right-0 top-0 h-[22px] border-b border-border bg-popover/85 backdrop-blur">
        {Array.from({ length: Math.max(0, countX) }, (_, index) => {
          const world = startX + index * step;
          const x = world * viewport.zoom + viewport.x;
          return (
            <div key={world} className="absolute top-0 h-full" style={{ left: x }}>
              <div className="absolute left-0 top-0 h-2 w-px bg-border" />
              <span className="absolute left-1 top-1 text-[9px] tabular-nums text-muted-foreground">
                {Math.round(world)}
              </span>
            </div>
          );
        })}
      </div>
      <div className="absolute bottom-0 left-0 top-0 w-[22px] border-r border-border bg-popover/85 backdrop-blur">
        {Array.from({ length: Math.max(0, countY) }, (_, index) => {
          const world = startY + index * step;
          const y = world * viewport.zoom + viewport.y;
          return (
            <div key={world} className="absolute left-0 w-full" style={{ top: y }}>
              <div className="absolute left-0 top-0 h-px w-2 bg-border" />
              <span className="absolute left-1 top-0.5 origin-top-left -rotate-90 text-[9px] tabular-nums text-muted-foreground">
                {Math.round(world)}
              </span>
            </div>
          );
        })}
      </div>
      <div className="absolute left-0 top-0 h-[22px] w-[22px] border-b border-r border-border bg-popover" />
    </div>
  );
}
