import { describe, expect, it } from "vitest";
import { getPageRange } from "./pageRange";

// Caso real: 138 comprobantes de a 25. La última página queda incompleta, y una URL vieja
// (?pagina=9 después de filtrar) puede pedir una página que ya no existe.
describe("getPageRange", () => {
  it.each([
    [1, 25, 138, { page: 1, pageCount: 6, from: 1, to: 25 }],
    [6, 25, 138, { page: 6, pageCount: 6, from: 126, to: 138 }],
    [9, 25, 138, { page: 6, pageCount: 6, from: 126, to: 138 }],
    [0, 25, 138, { page: 1, pageCount: 6, from: 1, to: 25 }],
    [2, 25, 50, { page: 2, pageCount: 2, from: 26, to: 50 }],
    [3, 25, 0, { page: 1, pageCount: 1, from: 0, to: 0 }],
  ])("página %i de a %i con %i filas", (page, pageSize, total, expected) => {
    expect(getPageRange(page, pageSize, total)).toEqual(expected);
  });
});
