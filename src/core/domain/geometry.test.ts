import { describe, expect, it } from "vitest";
import {
  applyMatrix,
  fitViewport,
  invert,
  localMatrix,
  localPoint,
  multiply,
  snapValue,
  worldBounds,
  worldMatrix,
  worldPoint,
} from "./geometry";
import { createFrame, createRect } from "./factories";
import { appendNode } from "./scene";
import { createPage } from "./factories";
import type { SceneNode } from "./types";

describe("geometry", () => {
  it("compõe e inverte matrizes", () => {
    const matrix = multiply(localMatrix({ x: 10, y: 20, width: 100, height: 50, rotation: 0 }), localMatrix({ x: 5, y: 7, width: 20, height: 10, rotation: 0 }));
    const point = applyMatrix(matrix, { x: 0, y: 0 });
    expect(point.x).toBeCloseTo(15);
    expect(point.y).toBeCloseTo(27);
    const back = applyMatrix(invert(matrix), point);
    expect(back.x).toBeCloseTo(0);
    expect(back.y).toBeCloseTo(0);
  });

  it("rotaciona em torno do centro", () => {
    const matrix = localMatrix({ x: 0, y: 0, width: 100, height: 100, rotation: 90 });
    const topLeft = applyMatrix(matrix, { x: 0, y: 0 });
    expect(topLeft.x).toBeCloseTo(100);
    expect(topLeft.y).toBeCloseTo(0);
  });

  it("calcula a posição mundial de filhos", () => {
    const page = createPage();
    const frame = createFrame(100, 50, 200, 100, { name: "Frame" });
    const child = createRect(10, 20, 50, 30, { name: "Filho" });
    appendNode(page, frame);
    appendNode(page, child, frame.id);
    expect(worldPoint(page.nodes, child.id, { x: 0, y: 0 })).toEqual({ x: 110, y: 70 });
    expect(localPoint(page.nodes, child.id, { x: 120, y: 80 })).toEqual({ x: 10, y: 10 });
    const bounds = worldBounds(page.nodes, child);
    expect(bounds).toEqual({ x: 110, y: 70, width: 50, height: 30 });
  });

  it("encaixa bordas com tolerância", () => {
    const result = snapValue(96, [{ value: 100, kind: "edge" }], 6);
    expect(result.delta).toBeCloseTo(4);
    expect(result.guide?.value).toBe(100);
  });

  it("ajusta o viewport ao conteúdo", () => {
    const viewport = fitViewport({ x: 0, y: 0, width: 1000, height: 500 }, { width: 600, height: 600 }, 64);
    expect(viewport.zoom).toBeCloseTo(0.472);
    expect(viewport.x).toBeCloseTo(64);
    expect(viewport.y).toBeCloseTo(182);
  });

  it("mantém a referência do nó raiz", () => {
    const node = createRect(0, 0, 10, 10);
    void (node as SceneNode);
    expect(worldMatrix({}, "missing", [])).toBeTruthy();
  });
});
