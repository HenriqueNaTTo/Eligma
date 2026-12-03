import type { Asset, EligmaDocument, SceneNode } from "@/core/domain/types";
import { resolveInstanceTree } from "@/core/domain/components";
import { boxShadowCss, fillsToStyle, filterCss, radiusCss, textStyleCss } from "@/core/domain/styles";
import { nodeToSvgFragment } from "./svg";

export type HtmlMode = "css" | "tailwind";

export interface HtmlExportOptions {
  mode?: HtmlMode;
  background?: string | null;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function kebab(value: string): string {
  return value.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`);
}

function cssObjectToString(style: Record<string, unknown>): string {
  return Object.entries(style)
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .map(([key, value]) => `${kebab(key)}:${String(value)}`)
    .join(";");
}

function findFrame(doc: EligmaDocument, frameId: string): SceneNode | null {
  for (const page of doc.pages) {
    const frame = page.nodes[frameId];
    if (frame) return frame;
  }
  return null;
}

function frameNodes(doc: EligmaDocument, frameId: string): Record<string, SceneNode> | null {
  for (const page of doc.pages) {
    if (page.nodes[frameId]) return page.nodes;
  }
  return null;
}

function baseStyle(node: SceneNode, root: boolean): Record<string, unknown> {
  const fills = fillsToStyle(node.fills);
  const stroke = node.strokes.find((item) => item.visible && item.width > 0);
  const strokeShadow =
    stroke && stroke.align !== "outside" && node.type !== "text"
      ? `inset 0 0 0 ${stroke.width}px ${stroke.color}`
      : "";
  const shadow = [boxShadowCss(node.effects, node.strokes), strokeShadow].filter(Boolean).join(", ");
  const style: Record<string, unknown> = {
    position: root ? "relative" : "absolute",
    left: root ? undefined : `${Math.round(node.x * 100) / 100}px`,
    top: root ? undefined : `${Math.round(node.y * 100) / 100}px`,
    width: `${Math.round(node.width * 100) / 100}px`,
    height: `${Math.round(node.height * 100) / 100}px`,
    transform: root ? undefined : node.rotation ? `rotate(${node.rotation}deg)` : undefined,
    transformOrigin: "center",
    opacity: node.opacity !== 1 ? node.opacity : undefined,
    mixBlendMode: node.blendMode !== "normal" ? node.blendMode : undefined,
    backgroundColor: fills.backgroundColor,
    backgroundImage: fills.backgroundImage,
    borderRadius: node.type === "ellipse" ? "50%" : radiusCss(node),
    boxShadow: shadow || undefined,
    filter: filterCss(node.effects),
    overflow: node.clip ? "hidden" : undefined,
  };
  if (root) {
    style.overflow = "hidden";
    style.position = "relative";
  }
  return style;
}

function textMarkup(node: SceneNode): string {
  if (!node.text) return "";
  const style = cssObjectToString(textStyleCss(node.text) as Record<string, unknown>);
  return `<div style="${style}"><span style="white-space:pre-wrap;width:100%">${escapeHtml(node.text.content).replace(/\n/g, "<br />")}</span></div>`;
}

function imageMarkup(node: SceneNode, assets: Record<string, Asset>): string {
  const asset = node.image ? assets[node.image.assetId] : undefined;
  if (!asset) return `<div style="width:100%;height:100%;display:grid;place-items:center;background:#27272a;color:#a1a1aa;font-size:10px">imagem</div>`;
  const fit = node.image?.fit === "cover" ? "cover" : node.image?.fit === "contain" ? "contain" : "fill";
  return `<img src="${asset.dataUrl}" alt="${escapeHtml(node.name)}" style="display:block;width:100%;height:100%;object-fit:${fit}" />`;
}

function nodeMarkup(
  node: SceneNode,
  doc: EligmaDocument,
  nodes: Record<string, SceneNode>,
  mode: HtmlMode,
  root = false,
): string {
  if (!node.visible) return "";
  if (node.type === "instance") {
    const resolved = resolveInstanceTree(doc, node);
    const wrapperStyle = cssObjectToString(baseStyle(node, root));
    if (!resolved) {
      return `<div style="${wrapperStyle}"></div>`;
    }
    const clonedRoot = resolved.nodes[resolved.rootId];
    const inner = clonedRoot
      ? nodeMarkup(clonedRoot, doc, resolved.nodes, mode, true)
      : "";
    return `<div style="${wrapperStyle}"><div style="width:${resolved.sourceWidth}px;height:${resolved.sourceHeight}px;transform:scale(${node.width / resolved.sourceWidth},${node.height / resolved.sourceHeight});transform-origin:0 0">${inner}</div></div>`;
  }

  const children = node.children
    .map((childId) => nodes[childId])
    .filter((child): child is SceneNode => Boolean(child))
    .map((child) => nodeMarkup(child, doc, nodes, mode))
    .join("");
  const style = cssObjectToString(baseStyle(node, root));

  let content = "";
  if (node.type === "text") content = textMarkup(node);
  else if (node.type === "image") content = imageMarkup(node, doc.assets);
  else if (node.type === "line" || node.type === "polygon" || node.type === "path") {
    content = nodeToSvgFragment(doc, node.id);
  }

  const inner =
    node.type === "ellipse"
      ? `<div style="position:absolute;inset:0;border-radius:999px;overflow:hidden">${content}${children}</div>`
      : `${content}${children}`;

  if (mode === "tailwind") {
    return `<div class="${tailwindClasses(node, root)}" style="${style}">${inner}</div>`;
  }
  return `<div style="${style}">${inner}</div>`;
}

function px(value: number): string {
  return `${Math.round(value * 100) / 100}px`;
}

function tailwindClasses(node: SceneNode, root: boolean): string {
  const classes: string[] = [root ? "relative" : "absolute"];
  if (!root) {
    classes.push("left-[" + px(node.x) + "]", "top-[" + px(node.y) + "]");
  }
  classes.push("w-[" + px(node.width) + "]", "h-[" + px(node.height) + "]");
  if (node.rotation) classes.push("rotate-[" + node.rotation + "deg]");
  if (node.opacity !== 1) classes.push("opacity-[" + node.opacity + "]");
  if (node.clip || root) classes.push("overflow-hidden");
  const uniformRadius = node.radius.every((value) => value === node.radius[0]);
  if (uniformRadius && node.radius[0] > 0) classes.push("rounded-[" + px(node.radius[0]) + "]");
  if (node.type === "frame" || node.type === "group" || node.type === "instance") classes.push("shrink-0");
  if (node.type === "frame") classes.push("relative");
  return classes.join(" ");
}

export function frameToHtml(
  doc: EligmaDocument,
  frameId: string,
  options: HtmlExportOptions = {},
): string {
  const frame = findFrame(doc, frameId);
  const nodes = frameNodes(doc, frameId);
  if (!frame || !nodes) throw new Error("Frame não encontrado");
  const mode = options.mode ?? "css";
  const background =
    options.background === null
      ? "transparent"
      : options.background ?? fillsToStyle(frame.fills).backgroundColor;
  const clone: SceneNode = { ...frame, x: 0, y: 0, rotation: 0, fills: background === "transparent" ? [] : frame.fills };
  const markup = nodeMarkup(clone, doc, nodes, mode, true);
  const fontLink =
    '<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">';
  const script = mode === "tailwind" ? '<script src="https://cdn.tailwindcss.com"></script>' : "";
  const css = `*{box-sizing:border-box}html,body{margin:0;padding:0;background:#0b0b0b;color:#f5f5f5;font-family:Inter,system-ui,sans-serif}body{padding:32px;display:flex;justify-content:center}.eligma-export{width:${frame.width}px;height:${frame.height}px;overflow:hidden;position:relative}`;
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(frame.name)} · Eligma</title>
${fontLink}
${script}
<style>${mode === "css" ? css : ""}</style>
</head>
<body>
<div class="eligma-export" style="width:${frame.width}px;height:${frame.height}px;overflow:hidden;position:relative;background:${background}">
${markup}
</div>
</body>
</html>`;
}

export function frameToTailwind(doc: EligmaDocument, frameId: string, options: HtmlExportOptions = {}): string {
  return frameToHtml(doc, frameId, { ...options, mode: "tailwind" });
}

export function frameToHtmlFragment(doc: EligmaDocument, frameId: string): string {
  const frame = findFrame(doc, frameId);
  const nodes = frameNodes(doc, frameId);
  if (!frame || !nodes) return "";
  return nodeMarkup({ ...frame, x: 0, y: 0, rotation: 0 }, doc, nodes, "css", true);
}
