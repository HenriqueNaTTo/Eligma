import type { CSSProperties } from "react";
import type { Effect, Paint, SceneNode, Stroke, TextProps } from "./types";

export interface FillStyle {
  backgroundColor: string;
  backgroundImage: string;
}

function hasAlpha(color: string): boolean {
  return /^#([0-9a-f]{8})$/i.test(color) || /^rgba?\(/i.test(color) || /hsla?\(/i.test(color);
}

export function withOpacity(color: string, opacity: number): string {
  if (opacity >= 0.999 || hasAlpha(color)) return color;
  if (opacity <= 0.001) return "transparent";
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(color)) {
    const hex = color.slice(1);
    const full = hex.length === 3 ? hex.split("").map((char) => char + char).join("") : hex;
    const r = parseInt(full.slice(0, 2), 16);
    const g = parseInt(full.slice(2, 4), 16);
    const b = parseInt(full.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  }
  return `color-mix(in srgb, ${color} ${Math.round(opacity * 100)}%, transparent)`;
}

export function gradientCss(paint: Paint): string {
  const stops = [...paint.stops].sort((a, b) => a.offset - b.offset);
  const list = stops.map((stop) => `${stop.color} ${Math.round(stop.offset * 100)}%`).join(", ");
  if (paint.type === "radial") return `radial-gradient(circle at 50% 50%, ${list})`;
  return `linear-gradient(${paint.angle}deg, ${list})`;
}

export function fillsToStyle(fills: Paint[]): FillStyle {
  const visible = fills.filter((paint) => paint.visible);
  if (visible.length === 0) return { backgroundColor: "transparent", backgroundImage: "none" };
  const layers: string[] = [];
  let base = "transparent";
  for (const [index, paint] of visible.entries()) {
    if (paint.type === "solid") {
      const color = withOpacity(paint.color, paint.opacity);
      if (index === visible.length - 1) base = color;
      else layers.push(`linear-gradient(${color}, ${color})`);
    } else {
      layers.push(gradientCss(paint));
    }
  }
  return { backgroundColor: base, backgroundImage: layers.length > 0 ? layers.join(", ") : "none" };
}

export function radiusCss(node: Pick<SceneNode, "radius">): string {
  return node.radius.map((value) => `${value}px`).join(" ");
}

export function borderCss(strokes: Stroke[]): string {
  const stroke = strokes.find((item) => item.visible && item.width > 0);
  if (!stroke) return "0px solid transparent";
  return `${stroke.width}px solid ${withOpacity(stroke.color, stroke.opacity)}`;
}

export function outlineCss(strokes: Stroke[]): string {
  const stroke = strokes.find((item) => item.visible && item.align === "outside" && item.width > 0);
  if (!stroke) return "";
  return `0 0 0 ${stroke.width}px ${withOpacity(stroke.color, stroke.opacity)}`;
}

export function shadowCss(effects: Effect[]): string[] {
  const shadows: string[] = [];
  for (const effect of effects) {
    if (!effect.visible) continue;
    if (effect.kind === "shadow") {
      const inset = effect.type === "inner" ? "inset " : "";
      shadows.push(
        `${inset}${effect.x}px ${effect.y}px ${effect.blur}px ${effect.spread}px ${withOpacity(effect.color, 1)}`,
      );
    }
  }
  return shadows;
}

export function filterCss(effects: Effect[]): string {
  const blurs: string[] = [];
  for (const effect of effects) {
    if (!effect.visible || effect.kind !== "blur") continue;
    blurs.push(`blur(${effect.radius}px)`);
  }
  return blurs.length > 0 ? blurs.join(" ") : "none";
}

export function boxShadowCss(effects: Effect[], strokes: Stroke[]): string {
  return [...shadowCss(effects), outlineCss(strokes)].filter(Boolean).join(", ") || "none";
}

export function textStyleCss(text: TextProps): CSSProperties {
  return {
    color: text.color,
    fontFamily: `"${text.fontFamily}", Inter, sans-serif`,
    fontSize: `${text.fontSize}px`,
    fontWeight: text.fontWeight,
    lineHeight: text.lineHeight,
    letterSpacing: `${text.letterSpacing}px`,
    textAlign: text.align,
    display: "flex",
    flexDirection: "column",
    justifyContent:
      text.verticalAlign === "middle"
        ? "center"
        : text.verticalAlign === "bottom"
          ? "flex-end"
          : "flex-start",
    whiteSpace: "pre-wrap",
    overflowWrap: "break-word",
    width: "100%",
    height: "100%",
  };
}

export function blendModeCss(node: Pick<SceneNode, "blendMode">): CSSProperties["mixBlendMode"] {
  return node.blendMode === "normal" ? undefined : (node.blendMode as CSSProperties["mixBlendMode"]);
}

export function nodeBaseStyle(node: SceneNode): CSSProperties {
  const fills = fillsToStyle(node.fills);
  return {
    position: "absolute",
    left: node.x,
    top: node.y,
    width: node.width,
    height: node.height,
    transform: node.rotation ? `rotate(${node.rotation}deg)` : undefined,
    transformOrigin: "center",
    opacity: node.opacity,
    mixBlendMode: blendModeCss(node),
    backgroundColor: fills.backgroundColor,
    backgroundImage: fills.backgroundImage,
    borderRadius: radiusCss(node),
    border: borderCss(node.strokes),
    boxShadow: boxShadowCss(node.effects, node.strokes),
    filter: filterCss(node.effects),
    overflow: node.clip ? "hidden" : undefined,
    pointerEvents: "none",
  };
}

export function contrastText(color: string): string {
  if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(color)) return "#ffffff";
  const hex = color.slice(1);
  const full = hex.length === 3 ? hex.split("").map((char) => char + char).join("") : hex;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? "#111111" : "#ffffff";
}

export function cssColorToHex(value: string): string {
  const trimmed = value.trim();
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(trimmed)) {
    if (trimmed.length === 4) {
      return `#${trimmed
        .slice(1)
        .split("")
        .map((char) => char + char)
        .join("")}`.toLowerCase();
    }
    return trimmed.toLowerCase();
  }
  return trimmed;
}
