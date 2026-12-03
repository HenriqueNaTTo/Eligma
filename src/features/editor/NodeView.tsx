import { memo, type CSSProperties } from "react";
import type { Asset, SceneNode } from "@/core/domain/types";
import { resolveInstanceTree } from "@/core/domain/components";
import { fillsToStyle, textStyleCss } from "@/core/domain/styles";
import type { EligmaDocument } from "@/core/domain/types";
import { cn } from "@/lib/utils";

export interface NodeViewProps {
  nodes: Record<string, SceneNode>;
  node: SceneNode;
  doc: EligmaDocument;
  assets: Record<string, Asset>;
  exporting?: boolean;
  depth?: number;
}

function wrapperStyle(node: SceneNode): CSSProperties {
  return {
    position: "absolute",
    left: node.x,
    top: node.y,
    width: node.width,
    height: node.height,
    transform: node.rotation ? `rotate(${node.rotation}deg)` : undefined,
    transformOrigin: "center",
    opacity: node.opacity,
    mixBlendMode: node.blendMode === "normal" ? undefined : (node.blendMode as CSSProperties["mixBlendMode"]),
    pointerEvents: "none",
    zIndex: depthToZ(node),
  };
}

function depthToZ(node: SceneNode): number | undefined {
  // A ordem vem do DOM; z-index fica reservado para instâncias resolvidas.
  void node;
  return undefined;
}

function contentStyle(node: SceneNode): CSSProperties {
  const fills = fillsToStyle(node.fills);
  const stroke = node.strokes.find((item) => item.visible && item.width > 0);
  const shadows = node.effects
    .filter((effect) => effect.visible && effect.kind === "shadow")
    .map((effect) => {
      if (effect.kind !== "shadow") return "";
      const inset = effect.type === "inner" ? "inset " : "";
      return `${inset}${effect.x}px ${effect.y}px ${effect.blur}px ${effect.spread}px ${effect.color}`;
    })
    .filter(Boolean);
  if (stroke && node.type !== "text") {
    shadows.push(`${stroke.align === "outside" ? "" : "inset "}0 0 0 ${stroke.width}px ${stroke.color}`);
  }
  const blurs = node.effects
    .filter((effect) => effect.visible && effect.kind === "blur")
    .map((effect) => (effect.kind === "blur" ? `blur(${effect.radius}px)` : ""))
    .filter(Boolean);
  return {
    position: "absolute",
    inset: 0,
    backgroundColor: fills.backgroundColor,
    backgroundImage: fills.backgroundImage,
    borderRadius: node.type === "ellipse" ? "50%" : node.radius.map((value) => `${value}px`).join(" "),
    boxShadow: shadows.length > 0 ? shadows.join(", ") : undefined,
    filter: blurs.length > 0 ? blurs.join(" ") : undefined,
    overflow: node.clip ? "hidden" : undefined,
  };
}

function TextContent({ node }: { node: SceneNode }) {
  if (!node.text) return null;
  return (
    <div style={textStyleCss(node.text)}>
      <div style={{ whiteSpace: "pre-wrap", width: "100%", overflowWrap: "break-word" }}>
        {node.text.content || " "}
      </div>
    </div>
  );
}

function PathContent({ node }: { node: SceneNode }) {
  const width = Math.max(1, node.width);
  const height = Math.max(1, node.height);
  const stroke = node.strokes.find((item) => item.visible) ?? node.strokes[0];
  const color = stroke?.color ?? "#f5f5f5";
  const strokeWidth = stroke?.width ?? 1;
  const points = node.path?.points ?? [];
  const fill = node.fills.find((paint) => paint.visible)?.color ?? "none";
  if (node.type === "line") {
    return (
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ display: "block" }}>
        <line x1={0} y1={0} x2={width} y2={height} stroke={color} strokeWidth={strokeWidth} />
      </svg>
    );
  }
  if (node.type === "ellipse") {
    return null;
  }
  if (points.length === 0) {
    const radius = Math.min(width, height) / 2;
    const sides = node.type === "polygon" ? 6 : 4;
    const generated = Array.from({ length: sides }, (_, index) => {
      const angle = (Math.PI * 2 * index) / sides - Math.PI / 2;
      return `${width / 2 + Math.cos(angle) * radius},${height / 2 + Math.sin(angle) * radius}`;
    }).join(" ");
    return (
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ display: "block" }}>
        <polygon points={generated} fill={fill} stroke={color} strokeWidth={strokeWidth} />
      </svg>
    );
  }
  const d = points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ");
  const closed = node.path?.closed ?? false;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ display: "block" }}>
      <path d={closed ? `${d} Z` : d} fill={fill} stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round" />
    </svg>
  );
}

function ImageContent({ node, assets }: { node: SceneNode; assets: Record<string, Asset> }) {
  const asset = node.image ? assets[node.image.assetId] : undefined;
  if (!asset) {
    return (
      <div className="grid h-full w-full place-items-center bg-muted text-[10px] text-muted-foreground">
        imagem
      </div>
    );
  }
  return (
    <img
      src={asset.dataUrl}
      alt={node.name}
      draggable={false}
      style={{
        width: "100%",
        height: "100%",
        objectFit: node.image?.fit ?? "cover",
        borderRadius: node.image?.cornerRadius ? `${node.image.cornerRadius}px` : undefined,
        display: "block",
      }}
    />
  );
}

function InstanceContent({
  node,
  doc,
  assets,
  exporting,
}: {
  node: SceneNode;
  doc: EligmaDocument;
  assets: Record<string, Asset>;
  exporting?: boolean;
}) {
  const resolved = resolveInstanceTree(doc, node);
  if (!resolved) {
    return (
      <div className="grid h-full w-full place-items-center border border-dashed border-destructive/40 text-[10px] text-destructive">
        componente ausente
      </div>
    );
  }
  const root = resolved.nodes[resolved.rootId];
  const scaleX = node.width / resolved.sourceWidth;
  const scaleY = node.height / resolved.sourceHeight;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div
        style={{
          width: resolved.sourceWidth,
          height: resolved.sourceHeight,
          transform: `scale(${scaleX}, ${scaleY})`,
          transformOrigin: "0 0",
        }}
      >
        {root ? (
          <NodeView
            nodes={resolved.nodes}
            node={root}
            doc={doc}
            assets={assets}
            exporting={exporting}
            depth={0}
          />
        ) : null}
      </div>
    </div>
  );
}

function NodeContent({
  node,
  doc,
  assets,
  children,
  exporting,
}: {
  node: SceneNode;
  doc: EligmaDocument;
  assets: Record<string, Asset>;
  children: React.ReactNode;
  exporting?: boolean;
}) {
  if (node.type === "text") return <TextContent node={node} />;
  if (node.type === "image") return <ImageContent node={node} assets={assets} />;
  if (node.type === "line" || node.type === "polygon" || node.type === "path") {
    return <PathContent node={node} />;
  }
  if (node.type === "instance") {
    return <InstanceContent node={node} doc={doc} assets={assets} exporting={exporting} />;
  }
  if (node.type === "ellipse") {
    return <div style={{ position: "absolute", inset: 0, borderRadius: "999px", overflow: "hidden" }}>{children}</div>;
  }
  return <>{children}</>;
}

export const NodeView = memo(function NodeView({
  nodes,
  node,
  doc,
  assets,
  exporting = false,
  depth = 0,
}: NodeViewProps) {
  if (!node.visible) return null;
  const isContainer = node.type === "frame" || node.type === "group";
  const children = isContainer
    ? node.children.map((childId) => {
        const child = nodes[childId];
        if (!child) return null;
        return (
          <NodeView
            key={child.id}
            nodes={nodes}
            node={child}
            doc={doc}
            assets={assets}
            exporting={exporting}
            depth={depth + 1}
          />
        );
      })
    : null;

  return (
    <div
      data-node-id={node.id}
      data-node-type={node.type}
      style={wrapperStyle(node)}
      className={cn(node.type === "frame" && "node-frame")}
    >
      <div style={contentStyle(node)}>
        <NodeContent node={node} doc={doc} assets={assets} exporting={exporting}>
          {children}
        </NodeContent>
      </div>
      {!exporting && (node.type === "frame" || node.type === "instance") && depth <= 1 ? (
        <div
          className={cn(
            "pointer-events-none absolute left-0 top-0 -translate-y-[18px] whitespace-nowrap text-[10px] font-medium",
            node.type === "frame" ? "text-muted-foreground" : "text-primary",
          )}
        >
          {node.type === "instance" ? "◇ " : node.isComponent ? "◆ " : ""}
          {node.name}
        </div>
      ) : null}
    </div>
  );
});

export interface SceneViewProps {
  nodes: Record<string, SceneNode>;
  rootIds: string[];
  doc: EligmaDocument;
  assets: Record<string, Asset>;
  exporting?: boolean;
}

export function SceneView({ nodes, rootIds, doc, assets, exporting }: SceneViewProps) {
  return (
    <>
      {rootIds.map((id) => {
        const node = nodes[id];
        if (!node) return null;
        return <NodeView key={id} nodes={nodes} node={node} doc={doc} assets={assets} exporting={exporting} />;
      })}
    </>
  );
}
