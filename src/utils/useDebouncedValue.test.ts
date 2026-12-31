import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDebouncedValue } from "./useDebouncedValue";

// Caso real: con 500 cobros, filtrar en cada tecla trababa el buscador del Facturador.
describe("useDebouncedValue", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("cambia una sola vez, al dejar de escribir", () => {
    const { result, rerender } = renderHook(
      ({ texto }) => useDebouncedValue(texto, 200),
      { initialProps: { texto: "" } },
    );
    rerender({ texto: "a" });
    act(() => vi.advanceTimersByTime(150));
    rerender({ texto: "an" });
    act(() => vi.advanceTimersByTime(150));
    expect(result.current).toBe("");
    act(() => vi.advanceTimersByTime(50));
    expect(result.current).toBe("an");
  });
});
