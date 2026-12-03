import type { Page, SceneNode, TextProps } from "./types";

let measureContext: CanvasRenderingContext2D | null | undefined;

function getMeasureContext(): CanvasRenderingContext2D | null {
  if (measureContext !== undefined) return measureContext;
  if (typeof document === "undefined") {
    measureContext = null;
    return null;
  }
  try {
    const canvas = document.createElement("canvas");
    measureContext = canvas.getContext("2d");
  } catch {
    measureContext = null;
  }
  return measureContext;
}

export function measureLineWidth(line: string, text: Pick<TextProps, "fontSize" | "fontWeight" | "fontFamily" | "letterSpacing">): number {
  if (!line) return 0;
  const context = getMeasureContext();
  const letterSpacing = text.letterSpacing * Math.max(0, line.length - 1);
  if (!context) return line.length * text.fontSize * 0.56 + letterSpacing;
  context.font = `${text.fontWeight} ${text.fontSize}px ${text.fontFamily}, Inter, sans-serif`;
  return context.measureText(line).width + letterSpacing;
}

function wrappedLineCount(line: string, text: TextProps, maxWidth: number): number {
  if (!line.trim()) return 1;
  const words = line.split(/\s+/);
  let lines = 1;
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (!current || measureLineWidth(candidate, text) <= maxWidth) {
      current = candidate;
    } else {
      lines += 1;
      current = word;
    }
  }
  return lines;
}

export function measureTextNode(node: SceneNode): { width: number; height: number } {
  const text = node.text;
  if (!text) return { width: node.width, height: node.height };
  const rawLines = text.content.split("\n");
  const maxWidth = Math.max(text.fontSize, node.width);
  const lineCount = rawLines.reduce((total, line) => total + wrappedLineCount(line, text, maxWidth), 0);
  const width = Math.max(
    text.fontSize,
    ...rawLines.map((line) => measureLineWidth(line, text)),
  );
  const height = Math.max(
    text.fontSize * text.lineHeight,
    lineCount * text.fontSize * text.lineHeight,
  );
  return { width: Math.ceil(width), height: Math.ceil(height) };
}

export function reflowText(node: SceneNode): void {
  if (!node.text) return;
  if (!node.text.autoHeight) return;
  const measured = measureTextNode(node);
  node.height = Math.max(1, measured.height);
}

export function isContainer(node: SceneNode): boolean {
  return node.type === "frame" || node.type === "group" || node.type === "instance";
}

export interface BoxBase {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Reposiciona um filho a partir do tamanho antigo e novo do pai. É usada no
 * redimensionamento interativo para que as constraints não acumulem deltas.
 */
export function applyConstraintToChild(
  child: SceneNode,
  base: BoxBase,
  parentBase: { width: number; height: number },
  parentNew: { width: number; height: number },
): void {
  const dx = parentNew.width - parentBase.width;
  const dy = parentNew.height - parentBase.height;
  const scaleX = parentBase.width > 0 ? parentNew.width / parentBase.width : 1;
  const scaleY = parentBase.height > 0 ? parentNew.height / parentBase.height : 1;

  child.x = base.x;
  child.width = base.width;
  const horizontal = child.constraints.horizontal;
  if (horizontal === "right") child.x = base.x + dx;
  else if (horizontal === "center") child.x = base.x + dx / 2;
  else if (horizontal === "scale") {
    child.x = base.x * scaleX;
    child.width = base.width * scaleX;
  } else if (horizontal === "left-right") child.width = base.width + dx;

  child.y = base.y;
  child.height = base.height;
  const vertical = child.constraints.vertical;
  if (vertical === "bottom") child.y = base.y + dy;
  else if (vertical === "center") child.y = base.y + dy / 2;
  else if (vertical === "scale") {
    child.y = base.y * scaleY;
    child.height = base.height * scaleY;
  } else if (vertical === "top-bottom") child.height = base.height + dy;

  child.width = Math.max(1, child.width);
  child.height = Math.max(1, child.height);
}

const clampSize = (value: number) => Math.max(0, value);

/**
 * Recalcula auto-layout de um nó e dos descendentes. A função é idempotente:
 * posições e tamanhos resultantes não mudam em uma segunda passada.
 */
export function reflowNode(nodes: Record<string, SceneNode>, id: string): void {
  const node = nodes[id];
  if (!node) return;

  if (node.type === "text") reflowText(node);

  if (!node.layout || node.layout.mode === "none") {
    for (const childId of node.children) reflowNode(nodes, childId);
    return;
  }

  for (const childId of node.children) reflowNode(nodes, childId);

  const layout = node.layout;
  const isRow = layout.mode === "horizontal";
  const [paddingTop, paddingRight, paddingBottom, paddingLeft] = layout.padding;
  const children = node.children
    .map((childId) => nodes[childId])
    .filter((child): child is SceneNode => Boolean(child) && child.visible);

  if (children.length === 0) {
    if (layout.width === "hug") node.width = Math.max(1, paddingLeft + paddingRight);
    if (layout.height === "hug") node.height = Math.max(1, paddingTop + paddingBottom);
    return;
  }

  const innerWidthForFill = Math.max(0, node.width - paddingLeft - paddingRight);
  const innerHeightForFill = Math.max(0, node.height - paddingTop - paddingBottom);

  const sizing = (child: SceneNode) => {
    const width =
      child.layout?.width === "fill" && layout.width !== "hug" && !isRow
        ? innerWidthForFill
        : child.width;
    const height =
      child.layout?.height === "fill" && layout.height !== "hug" && isRow
        ? innerHeightForFill
        : child.height;
    return { width: Math.max(1, width), height: Math.max(1, height) };
  };

  const measured = children.map((child) => ({ child, ...sizing(child) }));

  const mainSize = (item: { width: number; height: number }) => (isRow ? item.width : item.height);
  const crossSize = (item: { width: number; height: number }) => (isRow ? item.height : item.width);

  const totalMain = measured.reduce((sum, item) => sum + mainSize(item), 0) + layout.gap * Math.max(0, measured.length - 1);
  const maxCross = Math.max(...measured.map((item) => crossSize(item)));

  if (layout.width === "hug") {
    node.width = Math.max(1, clampSize((isRow ? totalMain : maxCross) + paddingLeft + paddingRight));
  }
  if (layout.height === "hug") {
    node.height = Math.max(1, clampSize((isRow ? maxCross : totalMain) + paddingTop + paddingBottom));
  }

  const innerWidth = Math.max(0, node.width - paddingLeft - paddingRight);
  const innerHeight = Math.max(0, node.height - paddingTop - paddingBottom);

  // Segunda passada: com o tamanho final do container, aplica fill transversal.
  const final = measured.map((item) => {
    let width = item.width;
    let height = item.height;
    if (item.child.layout?.width === "fill" && layout.width !== "hug" && !isRow) width = innerWidth;
    if (item.child.layout?.height === "fill" && layout.height !== "hug" && isRow) height = innerHeight;
    return { child: item.child, width: Math.max(1, width), height: Math.max(1, height) };
  });

  const crossAvailable = isRow ? innerHeight : innerWidth;
  for (const item of final) {
    if (item.child.layout?.width === "fill" && layout.counter === "stretch" && !isRow) item.width = innerWidth;
    if (item.child.layout?.height === "fill" && layout.counter === "stretch" && isRow) item.height = innerHeight;
    item.child.width = item.width;
    item.child.height = item.height;
  }

  let gap = layout.gap;
  let start = 0;
  const total = final.reduce((sum, item) => sum + mainSize(item), 0) + gap * Math.max(0, final.length - 1);
  const free = (isRow ? innerWidth : innerHeight) - total;
  if (layout.primary === "center") start = free / 2;
  else if (layout.primary === "end") start = free;
  else if (layout.primary === "space-between" && final.length > 1) {
    gap = Math.max(layout.gap, layout.gap + free / (final.length - 1));
    start = 0;
  }

  if (layout.wrap && isRow) {
    layoutWrapRow(node, final, {
      paddingTop,
      paddingLeft,
      innerWidth,
      gap,
    });
    return;
  }

  let cursor = start;
  for (const item of final) {
    const itemCross = isRow ? item.height : item.width;
    let crossOffset = 0;
    if (layout.counter === "center") crossOffset = (crossAvailable - itemCross) / 2;
    else if (layout.counter === "end") crossOffset = crossAvailable - itemCross;

    if (isRow) {
      item.child.x = paddingLeft + cursor;
      item.child.y = paddingTop + crossOffset;
      cursor += item.width + gap;
    } else {
      item.child.y = paddingTop + cursor;
      item.child.x = paddingLeft + crossOffset;
      cursor += item.height + gap;
    }
  }
}

function layoutWrapRow(
  node: SceneNode,
  items: { child: SceneNode; width: number; height: number }[],
  options: { paddingTop: number; paddingLeft: number; innerWidth: number; gap: number },
): void {
  const { paddingTop, paddingLeft, innerWidth, gap } = options;
  let x = paddingLeft;
  let y = paddingTop;
  let lineHeight = 0;
  let count = 0;
  for (const item of items) {
    if (count > 0 && x + item.width > paddingLeft + innerWidth) {
      x = paddingLeft;
      y += lineHeight + gap;
      lineHeight = 0;
      count = 0;
    }
    item.child.x = x;
    item.child.y = y;
    x += item.width + gap;
    lineHeight = Math.max(lineHeight, item.height);
    count += 1;
  }
  if (node.layout?.height === "hug") {
    node.height = Math.max(1, y + lineHeight + node.layout.padding[2]);
  }
}

export function reflowPage(page: Page): void {
  for (const rootId of page.rootIds) reflowNode(page.nodes, rootId);
}

export function reflowSubtree(page: Page, nodeId: string): void {
  reflowNode(page.nodes, nodeId);
}

/**
 * Aplica constraints quando o pai muda de tamanho. Usado pelo inspector ao
 * redimensionar um frame com filhos.
 */
export function applyConstraints(
  parent: SceneNode,
  children: SceneNode[],
  previousWidth: number,
  previousHeight: number,
): void {
  const deltaX = parent.width - previousWidth;
  const deltaY = parent.height - previousHeight;
  const scaleX = previousWidth > 0 ? parent.width / previousWidth : 1;
  const scaleY = previousHeight > 0 ? parent.height / previousHeight : 1;

  for (const child of children) {
    const horizontal = child.constraints.horizontal;
    if (horizontal === "right") child.x += deltaX;
    else if (horizontal === "center") child.x += deltaX / 2;
    else if (horizontal === "scale") {
      child.x *= scaleX;
      child.width *= scaleX;
    } else if (horizontal === "left-right") child.width += deltaX;

    const vertical = child.constraints.vertical;
    if (vertical === "bottom") child.y += deltaY;
    else if (vertical === "center") child.y += deltaY / 2;
    else if (vertical === "scale") {
      child.y *= scaleY;
      child.height *= scaleY;
    } else if (vertical === "top-bottom") child.height += deltaY;
  }
}
