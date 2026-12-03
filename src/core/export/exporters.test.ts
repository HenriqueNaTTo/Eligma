import { describe, expect, it } from "vitest";
import { createDocument, createFrame, createRect, createText, solidPaint } from "../domain/factories";
import { appendNode } from "../domain/scene";
import { frameToAtlas, frameToAtlasJson } from "./atlas";
import { frameToHtml, frameToTailwind } from "./html";
import { frameToSvg, nodeCssSnippet } from "./svg";

function sample() {
  const doc = createDocument("Exportação");
  const page = doc.pages[0];
  const frame = createFrame(0, 0, 400, 300, {
    name: "Tela",
    fills: [solidPaint("#101010")],
  });
  const text = createText(24, 24, 260, 44, "Olá, Eligma", {
    name: "Título",
    text: {
      content: "Olá, Eligma",
      fontFamily: "Inter",
      fontSize: 28,
      fontWeight: 700,
      lineHeight: 1.2,
      letterSpacing: 0,
      align: "left",
      verticalAlign: "top",
      color: "#ffffff",
      autoHeight: true,
    },
  });
  const card = createRect(24, 100, 160, 80, { name: "Card", fills: [solidPaint("#3b82f6")], radius: [8, 8, 8, 8] });
  appendNode(page, frame);
  appendNode(page, text, frame.id);
  appendNode(page, card, frame.id);
  return { doc, frame };
}

describe("exportadores", () => {
  it("gera SVG com texto e formas", () => {
    const { doc, frame } = sample();
    const svg = frameToSvg(doc, frame.id);
    expect(svg).toContain("<svg");
    expect(svg).toContain("Olá, Eligma");
    expect(svg).toContain("<rect");
    expect(svg).toContain('width="400"');
  });

  it("gera HTML autônomo e Tailwind", () => {
    const { doc, frame } = sample();
    const html = frameToHtml(doc, frame.id);
    expect(html).toContain("<!doctype html>");
    expect(html).toContain("Olá, Eligma");
    expect(html).toContain("width:400px");
    const tailwind = frameToTailwind(doc, frame.id);
    expect(tailwind).toContain("class=");
    expect(tailwind).toContain("relative");
    expect(tailwind).toContain("cdn.tailwindcss.com");
  });

  it("gera atlas com sprites e pivô", () => {
    const { doc, frame } = sample();
    const atlas = frameToAtlas(doc, frame.id);
    expect(atlas.frame.width).toBe(400);
    expect(atlas.sprites.length).toBeGreaterThanOrEqual(2);
    expect(atlas.sprites[0].pivot).toEqual({ x: 0.5, y: 0.5 });
    expect(frameToAtlasJson(doc, frame.id)).toContain('"sprites"');
  });

  it("gera snippet CSS da camada", () => {
    const { doc, frame } = sample();
    const page = doc.pages[0];
    const text = Object.values(page.nodes).find((node) => node.type === "text")!;
    expect(nodeCssSnippet(text)).toContain("position: absolute");
    expect(frame.name).toBe("Tela");
  });
});
