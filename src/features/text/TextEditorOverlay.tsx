import { useEffect, useRef, useState } from "react";
import type { Page, SceneNode, Viewport } from "@/core/domain/types";
import { worldPoint } from "@/core/domain/geometry";

export function TextEditorOverlay({
  node,
  page,
  viewport,
  onCommit,
  onCancel,
}: {
  node: SceneNode;
  page: Page;
  viewport: Viewport;
  onCommit: (content: string) => void;
  onCancel: () => void;
}) {
  const text = node.text;
  const [value, setValue] = useState(text?.content ?? "");
  const ref = useRef<HTMLTextAreaElement>(null);
  const committed = useRef(false);

  useEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, []);

  if (!text) return null;

  const topLeft = worldPoint(page.nodes, node.id, { x: 0, y: 0 });
  const commit = (next: string) => {
    if (committed.current) return;
    committed.current = true;
    onCommit(next);
  };

  return (
    <div
      className="absolute z-40"
      style={{
        left: topLeft.x * viewport.zoom + viewport.x,
        top: topLeft.y * viewport.zoom + viewport.y,
        width: Math.max(8, node.width * viewport.zoom),
        height: Math.max(8, node.height * viewport.zoom),
        transform: node.rotation ? `rotate(${node.rotation}deg)` : undefined,
        transformOrigin: "center",
      }}
    >
      <textarea
        ref={ref}
        value={value}
        spellCheck={false}
        onChange={(event) => setValue(event.target.value)}
        onBlur={() => commit(value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            committed.current = true;
            onCancel();
          } else if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            commit(value);
          }
        }}
        style={{
          width: "100%",
          height: "100%",
          resize: "none",
          border: "1px solid hsl(var(--primary))",
          outline: "none",
          padding: 0,
          margin: 0,
          backgroundColor: "transparent",
          color: text.color,
          caretColor: "hsl(var(--primary))",
          fontFamily: `"${text.fontFamily}", Inter, sans-serif`,
          fontSize: `${text.fontSize * viewport.zoom}px`,
          fontWeight: text.fontWeight,
          lineHeight: text.lineHeight,
          letterSpacing: `${text.letterSpacing * viewport.zoom}px`,
          textAlign: text.align,
          overflow: "hidden",
          whiteSpace: "pre-wrap",
          userSelect: "text",
        }}
      />
    </div>
  );
}
