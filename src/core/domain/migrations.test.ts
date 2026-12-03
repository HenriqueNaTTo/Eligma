import { describe, expect, it } from "vitest";
import { createDocument, createText, solidPaint } from "./factories";
import { appendNode } from "./scene";
import { documentStats, parseDocument, serializeDocument } from "./migrations";

describe("formato .eligma", () => {
  it("serializa e relê o documento", () => {
    const doc = createDocument("Projeto de teste");
    const page = doc.pages[0];
    const text = createText(20, 30, 200, 40, "Olá, Eligma", {
      fills: [solidPaint("#000000")],
    });
    appendNode(page, text);
    const raw = serializeDocument(doc);
    const parsed = parseDocument(raw);
    expect(parsed.name).toBe("Projeto de teste");
    expect(parsed.pages[0].nodes[text.id]).toBeTruthy();
    expect(parsed.pages[0].rootIds).toContain(text.id);
    expect(parsed.schemaVersion).toBe(1);
  });

  it("reconstrói roots quando a lista está ausente", () => {
    const doc = createDocument("Sem roots");
    const page = doc.pages[0];
    page.rootIds = [];
    const text = createText(0, 0, 100, 20, "Camada");
    page.nodes[text.id] = text;
    const parsed = parseDocument(JSON.stringify(doc));
    expect(parsed.pages[0].rootIds).toContain(text.id);
    expect(parsed.pages[0].nodes[text.id].parentId).toBeNull();
  });

  it("rejeita JSON inválido", () => {
    expect(() => parseDocument("{not-json")).toThrow();
  });

  it("conta páginas, nós e componentes", () => {
    const doc = createDocument();
    expect(documentStats(doc)).toEqual({ pages: 1, nodes: 0, components: 0, assets: 0 });
  });
});
