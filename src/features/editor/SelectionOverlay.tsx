import type { CSSProperties } from "react";
import type { Rect } from "@/core/domain/geometry";
import { cn } from "@/lib/utils";

const HANDLES = [
  "nw",
  "n",
  "ne",
  "e",
  "se",
  "s",
  "sw",
  "w",
] as const;

export type HandleId = (typeof HANDLES)[number] | "rotate";

export interface SelectionOverlayProps {
  bounds: Rect | null;
  rotation?: number;
  zoom: number;
  showHandles: boolean;
  showRotate: boolean;
  label?: string;
  hovered?: Rect | null;
}

export function SelectionOverlay({
  bounds,
  rotation = 0,
  zoom,
  showHandles,
  showRotate,
  label,
  hovered,
}: SelectionOverlayProps) {
  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      {hovered ? (
        <div
          className="absolute border border-primary/45"
          style={{
            left: hovered.x,
            top: hovered.y,
            width: hovered.width,
            height: hovered.height,
          }}
        />
      ) : null}
      {bounds ? (
        <div
          className="absolute"
          style={{
            left: bounds.x,
            top: bounds.y,
            width: bounds.width,
            height: bounds.height,
            transform: rotation ? `rotate(${rotation}deg)` : undefined,
            transformOrigin: "center",
          }}
        >
          <div className="absolute inset-0 border-[1.5px] border-primary shadow-[0_0_0_1px_rgba(255,255,255,0.12)]" />
          {label ? (
            <span className="absolute -top-[18px] left-0 whitespace-nowrap bg-primary px-1 text-[9px] font-semibold uppercase tracking-wide text-primary-foreground">
              {label}
            </span>
          ) : null}
          {showHandles
            ? HANDLES.map((handle) => (
                <button
                  key={handle}
                  type="button"
                  data-handle={handle}
                  aria-label={`Redimensionar ${handle}`}
                  className={cn(
                    "pointer-events-auto absolute h-2 w-2 border border-primary bg-background",
                    handle === "n" || handle === "s" ? "cursor-ns-resize" : "cursor-nwse-resize",
                    handle === "e" || handle === "w" ? "cursor-ew-resize" : "",
                  )}
                  style={handlePosition(handle)}
                />
              ))
            : null}
          {showRotate ? (
            <>
              <div className="absolute left-1/2 top-0 h-5 w-px -translate-x-1/2 -translate-y-full bg-primary" />
              <button
                type="button"
                data-handle="rotate"
                aria-label="Rotacionar"
                className="pointer-events-auto absolute left-1/2 top-0 h-2.5 w-2.5 -translate-x-1/2 -translate-y-[calc(100%+20px)] rounded-full border border-primary bg-background cursor-grab"
              />
            </>
          ) : null}
          <span className="pointer-events-none absolute left-0 top-full mt-1 whitespace-nowrap bg-popover/90 px-1 py-0.5 text-[9px] tabular-nums text-muted-foreground">
            {Math.round(bounds.width / zoom)} × {Math.round(bounds.height / zoom)}
          </span>
        </div>
      ) : null}
    </div>
  );
}

function handlePosition(handle: HandleId): CSSProperties {
  const base: CSSProperties = { transform: "translate(-50%, -50%)" };
  switch (handle) {
    case "nw":
      return { ...base, left: 0, top: 0, cursor: "nwse-resize" };
    case "n":
      return { ...base, left: "50%", top: 0 };
    case "ne":
      return { ...base, left: "100%", top: 0, cursor: "nesw-resize" };
    case "e":
      return { ...base, left: "100%", top: "50%" };
    case "se":
      return { ...base, left: "100%", top: "100%", cursor: "nwse-resize" };
    case "s":
      return { ...base, left: "50%", top: "100%" };
    case "sw":
      return { ...base, left: 0, top: "100%", cursor: "nesw-resize" };
    case "w":
      return { ...base, left: 0, top: "50%" };
    default:
      return base;
  }
}
