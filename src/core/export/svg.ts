import type { EligmaDocument, Paint, SceneNode } from "@/core/domain/types";
import { resolveInstanceTree } from "@/core/domain/components";
import { fillsToStyle } from "@/core/domain/styles";

export interface SvgExportOptions {
  /** Fundo do frame; `null` mantém transparente. */
  background?: string | null;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function findFrame(doc: EligmaDocument, frameId: string): { page: EligmaDocument["pages"][number]; frame: SceneNode } | null {
  for (const page of doc.pages) {
    const frame = page.nodes[frameId];
    if (frame) return { page, frame };
  }
  return null;
}

function paintFill(paint: Paint, defs: string[], id: string): string {
  if (paint.type === "solid") return paint.color;
  const gradientId = `grad-${id}`;
  const stops = [...paint.stops]
    .sort((a, b) => a.offset - b.offset)
    .map((stop) => `<stop offset="${Math.round(stop.offset * 100)}%" stop-color="${stop.color}" />`)
    .join("");
  if (paint.type === "radial") {
    defs.push(`<radialGradient id="${gradientId}" cx="50%" cy="50%" r="75%">${stops}</radialGradient>`);
  } else {
    defs.push(
      `<linearGradient id="${gradientId}" x1="0" y1="0" x2="1" y2="0" gradientTransform="rotate(${paint.angle} 0.5 0.5)">${stops}</linearGradient>`,
    );
  }
  return `url(#${gradientId})`;
}

function shadowFilter(node: SceneNode, defs: string[]): string {
  const shadow = node.effects.find((effect) => effect.visible && effect.kind === "shadow");
  if (!shadow || shadow.kind !== "shadow") return "";
  const id = `shadow-${node.id}`;
  defs.push(
    `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="${shadow.x}" dy="${shadow.y}" stdDeviation="${Math.max(0, shadow.blur / 2)}" flood-color="${shadow.color}" /></filter>`,
  );
  return id;
}

function opacityOf(paint: Paint): number {
  return Math.min(1, Math.max(0, paint.opacity));
}

function renderNode(
  node: SceneNode,
  doc: EligmaDocument,
  defs: string[],
  width: number,
  height: number,
  isRoot = false,
): string {
  if (!node.visible) return "";
  const children = node.children
    .map((childId) => doc.pages.flatMap((page) => Object.values(page.nodes)).find((item) => item.id === childId))
    .filter((child): child is SceneNode => Boolean(child));
  const page = doc.pages.find((item) => item.nodes[node.id]);
  const childNodes = page
    ? node.children.map((childId) => page.nodes[childId]).filter((child): child is SceneNode => Boolean(child))
    : children;

  const transform = isRoot
    ? ""
    : `translate(${node.x} ${node.y})${node.rotation ? ` rotate(${node.rotation} ${node.width / 2} ${node.height / 2})` : ""}`;
  const clipId = node.clip ? `clip-${node.id}` : "";
  if (node.clip) {
    defs.push(
      `<clipPath id="${clipId}"><rect width="${node.width}" height="${node.height}" rx="${node.radius[0] || 0}" /></clipPath>`,
    );
  }
  const filter = shadowFilter(node, defs);
  const opacity = node.opacity < 1 ? ` opacity="${node.opacity}"` : "";
  const clip = clipId ? ` clip-path="url(#${clipId})"` : "";
  const filterAttr = filter ? ` filter="url(#${filter})"` : "";
  const groupOpen = `<g${transform ? ` transform="${transform}"` : ""}${opacity}${clip}${filterAttr}>`;

  const fillPaint = node.fills.find((paint) => paint.visible);
  const fill = fillPaint ? paintFill(fillPaint, defs, `${node.id}-fill`) : "none";
  const fillOpacity = fillPaint && fillPaint.type === "solid" && fillPaint.opacity < 1 ? ` fill-opacity="${opacityOf(fillPaint)}"` : "";
  const stroke = node.strokes.find((item) => item.visible && item.width > 0);
  const strokeAttrs = stroke
    ? ` stroke="${stroke.color}" stroke-width="${stroke.width}"${stroke.opacity < 1 ? ` stroke-opacity="${stroke.opacity}"` : ""}${stroke.dash.length > 0 ? ` stroke-dasharray="${stroke.dash.join(" ")}"` : ""}`
    : "";

  let shape = "";
  if (node.type === "frame" || node.type === "rect" || node.type === "instance") {
    shape = node.type === "instance"
      ? ""
      : `<rect width="${node.width}" height="${node.height}" rx="${node.radius[0] || 0}" fill="${fill}"${fillOpacity}${strokeAttrs} />`;
  } else if (node.type === "ellipse") {
    shape = `<ellipse cx="${node.width / 2}" cy="${node.height / 2}" rx="${node.width / 2}" ry="${node.height / 2}" fill="${fill}"${fillOpacity}${strokeAttrs} />`;
  } else if (node.type === "line") {
    shape = `<line x1="0" y1="0" x2="${node.width}" y2="${node.height}" ${strokeAttrs || `stroke="${node.strokes[0]?.color ?? "#ffffff"}" stroke-width="${node.strokes[0]?.width ?? 1}"`} />`;
  } else if (node.type === "text" && node.text) {
    const text = node.text;
    const lines = text.content.split("\n");
    const lineHeight = text.fontSize * text.lineHeight;
    const offsetY =
      text.verticalAlign === "middle"
        ? (node.height - lines.length * lineHeight) / 2 + text.fontSize * 0.82
        : text.verticalAlign === "bottom"
          ? node.height - lines.length * lineHeight + text.fontSize * 0.82
          : text.fontSize * 0.82;
    const anchor = text.align === "center" ? "middle" : text.align === "right" ? "end" : "start";
    const x = text.align === "center" ? node.width / 2 : text.align === "right" ? node.width : 0;
    const tspans = lines
      .map((line, index) => `<tspan x="${x}" dy="${index === 0 ? 0 : lineHeight}">${escapeXml(line || " ")}</tspan>`)
      .join("");
    shape = `<text x="${x}" y="${offsetY}" fill="${text.color}" font-family="${escapeXml(text.fontFamily)}, Inter, sans-serif" font-size="${text.fontSize}" font-weight="${text.fontWeight}" letter-spacing="${text.letterSpacing}" text-anchor="${anchor}" xml:space="preserve">${tspans}</text>`;
  } else if (node.type === "image" && node.image) {
    const asset = doc.assets[node.image.assetId];
    if (asset) {
      const preserve =
        node.image.fit === "cover" ? "xMidYMid slice" : node.image.fit === "contain" ? "xMidYMid meet" : "none";
      shape = `<image href="${asset.dataUrl}" width="${node.width}" height="${node.height}" preserveAspectRatio="${preserve}" />`;
    }
  } else if (node.type === "polygon" || node.type === "path") {
    const points = node.path?.points ?? [];
    if (points.length > 0) {
      const d = points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ");
      shape =
        node.type === "polygon" || node.path?.closed
          ? `<path d="${d} Z" fill="${fill}"${fillOpacity}${strokeAttrs} />`
          : `<path d="${d}" fill="none"${strokeAttrs} />`;
    } else {
      const sides = node.type === "polygon" ? 6 : 4;
      const radius = Math.min(node.width, node.height) / 2;
      const generated = Array.from({ length: sides }, (_, index) => {
        const angle = (Math.PI * 2 * index) / sides - Math.PI / 2;
        return `${node.width / 2 + Math.cos(angle) * radius},${node.height / 2 + Math.sin(angle) * radius}`;
      }).join(" ");
      shape = `<polygon points="${generated}" fill="${fill}"${fillOpacity}${strokeAttrs} />`;
    }
  }

  let instanceMarkup = "";
  if (node.type === "instance") {
    const resolved = resolveInstanceTree(doc, node);
    if (resolved) {
      const root = resolved.nodes[resolved.rootId];
      if (root) {
        instanceMarkup = `<g transform="scale(${node.width / resolved.sourceWidth} ${node.height / resolved.sourceHeight})">${renderNode(root, doc, defs, resolved.sourceWidth, resolved.sourceHeight)}</g>`;
      }
    }
  }

  const childrenMarkup = childNodes.map((child) => renderNode(child, doc, defs, width, height)).join("");
  return `${groupOpen}${shape}${instanceMarkup}${childrenMarkup}</g>`;
}

export function frameToSvg(doc: EligmaDocument, frameId: string, options: SvgExportOptions = {}): string {
  const found = findFrame(doc, frameId);
  if (!found) throw new Error("Frame não encontrado");
  const defs: string[] = [];
  const markup = renderNode(found.frame, doc, defs, found.frame.width, found.frame.height, true);
  const background =
    options.background === null
      ? ""
      : `<rect width="${found.frame.width}" height="${found.frame.height}" fill="${options.background ?? found.page.background}" />`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${found.frame.width}" height="${found.frame.height}" viewBox="0 0 ${found.frame.width} ${found.frame.height}">
<defs>${defs.join("")}</defs>
${background}
${markup}
</svg>`;
}

export function nodeToSvgFragment(doc: EligmaDocument, nodeId: string): string {
  const page = doc.pages.find((item) => item.nodes[nodeId]);
  const node = page?.nodes[nodeId];
  if (!node) return "";
  const defs: string[] = [];
  const markup = renderNode(node, doc, defs, node.width, node.height, true);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${node.width}" height="${node.height}" viewBox="0 0 ${node.width} ${node.height}"><defs>${defs.join("")}</defs>${markup}</svg>`;
}

export function nodeCssSnippet(node: SceneNode): string {
  const fill = fillsToStyle(node.fills);
  return `.${node.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "camada"} {
  position: absolute;
  left: ${Math.round(node.x)}px;
  top: ${Math.round(node.y)}px;
  width: ${Math.round(node.width)}px;
  height: ${Math.round(node.height)}px;
  background-color: ${fill.backgroundColor};
  background-image: ${fill.backgroundImage};
  border-radius: ${node.radius.map((value) => `${value}px`).join(" ")};
  opacity: ${node.opacity};
}`;
}
