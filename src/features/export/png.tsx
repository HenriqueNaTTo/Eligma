import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { toBlob } from "html-to-image";
import { NodeView } from "@/features/editor/NodeView";
import type { EligmaDocument, SceneNode } from "@/core/domain/types";

export interface PngExportOptions {
  scale?: number;
  transparent?: boolean;
}

function findFrame(doc: EligmaDocument, frameId: string): { frame: SceneNode; nodes: Record<string, SceneNode> } {
  for (const page of doc.pages) {
    const frame = page.nodes[frameId];
    if (frame) return { frame, nodes: page.nodes };
  }
  throw new Error("Frame não encontrado");
}

function ExportFrame({
  doc,
  frame,
  nodes,
  transparent,
}: {
  doc: EligmaDocument;
  frame: SceneNode;
  nodes: Record<string, SceneNode>;
  transparent?: boolean;
}) {
  const variant: SceneNode = {
    ...frame,
    x: 0,
    y: 0,
    rotation: 0,
    opacity: 1,
    clip: true,
    fills: transparent ? [] : frame.fills,
    strokes: transparent ? [] : frame.strokes,
    effects: transparent ? [] : frame.effects,
  };
  const exportNodes = { ...nodes, [frame.id]: variant };
  return (
    <div style={{ position: "relative", width: frame.width, height: frame.height, overflow: "hidden" }}>
      <NodeView nodes={exportNodes} node={variant} doc={doc} assets={doc.assets} exporting />
    </div>
  );
}

/** Renderiza o frame fora da tela e devolve um PNG na escala pedida. */
export async function frameToPng(
  doc: EligmaDocument,
  frameId: string,
  options: PngExportOptions = {},
): Promise<Blob> {
  const { frame, nodes } = findFrame(doc, frameId);
  const scale = Math.min(4, Math.max(0.5, options.scale ?? 1));
  const container = document.createElement("div");
  container.style.cssText = `position:fixed;left:-100000px;top:0;width:${frame.width}px;height:${frame.height}px;overflow:hidden;background:transparent;`;
  document.body.appendChild(container);
  const root = createRoot(container);
  try {
    flushSync(() => {
      root.render(<ExportFrame doc={doc} frame={frame} nodes={nodes} transparent={options.transparent} />);
    });
    if (document.fonts?.ready) await document.fonts.ready;
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    const blob = await toBlob(container, {
      pixelRatio: scale,
      cacheBust: true,
    });
    if (!blob) throw new Error("Não foi possível gerar o PNG");
    return blob;
  } finally {
    root.unmount();
    container.remove();
  }
}
