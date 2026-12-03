import { describe, expect, it } from "vitest";
import { createFrame, createPage, createRect, createText, DEFAULT_LAYOUT, DEFAULT_TEXT } from "./factories";
import { appendNode } from "./scene";
import { measureTextNode, reflowNode, reflowPage } from "./layout";

function baseLayout(overrides: Partial<typeof DEFAULT_LAYOUT> = {}): typeof DEFAULT_LAYOUT {
  return { ...DEFAULT_LAYOUT, ...overrides };
}

describe("auto-layout", () => {
  it("posiciona filhos em uma linha com gap e padding", () => {
    const page = createPage();
    const frame = createFrame(0, 0, 200, 100, {
      name: "Fila",
      fills: [],
      layout: baseLayout({ mode: "horizontal", gap: 10, padding: [10, 10, 10, 10] }),
    });
    const first = createRect(0, 0, 50, 20);
    const second = createRect(0, 0, 30, 20);
    appendNode(page, frame);
    appendNode(page, first, frame.id);
    appendNode(page, second, frame.id);

    reflowNode(page.nodes, frame.id);

    expect(first.x).toBe(10);
    expect(second.x).toBe(70);
    expect(first.y).toBe(10);
    expect(frame.width).toBe(200);
    expect(frame.height).toBe(100);
  });

  it("cresce o container com hug", () => {
    const page = createPage();
    const frame = createFrame(0, 0, 1, 100, {
      name: "Hug",
      fills: [],
      layout: baseLayout({ mode: "horizontal", gap: 10, padding: [10, 10, 10, 10], width: "hug" }),
    });
    const first = createRect(0, 0, 50, 20);
    const second = createRect(0, 0, 30, 20);
    appendNode(page, frame);
    appendNode(page, first, frame.id);
    appendNode(page, second, frame.id);

    reflowNode(page.nodes, frame.id);
    expect(frame.width).toBe(110);
  });

  it("aplica fill transversal em coluna", () => {
    const page = createPage();
    const frame = createFrame(0, 0, 200, 100, {
      name: "Coluna",
      fills: [],
      layout: baseLayout({ mode: "vertical", gap: 8, padding: [10, 10, 10, 10] }),
    });
    const child = createRect(0, 0, 20, 20, { layout: baseLayout({ width: "fill" }) });
    appendNode(page, frame);
    appendNode(page, child, frame.id);

    reflowNode(page.nodes, frame.id);
    expect(child.width).toBe(180);
    expect(child.x).toBe(10);
    expect(child.y).toBe(10);
  });

  it("mede e ajusta a altura do texto", () => {
    const page = createPage();
    const text = createText(0, 0, 200, 10, "Olá", {
      text: { ...DEFAULT_TEXT, content: "Olá", autoHeight: true },
    });
    appendNode(page, text);
    const measured = measureTextNode(text);
    expect(measured.width).toBeGreaterThan(0);
    reflowPage(page);
    expect(text.height).toBeCloseTo(24);
  });
});
