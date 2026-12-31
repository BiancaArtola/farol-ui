import { describe, expect, it } from "vitest";
import { computePanelPosition, isAnchorVisible } from "./panelPosition";

// Caso real: el calendario del filtro de fecha mide unos 360 px y en una ventana de 600 u 800 px
// de alto quedaba cortado abajo, sin forma de llegar a "Borrar fechas": al desplazar la página el
// panel se cierra.
describe("computePanelPosition", () => {
  const panel = { width: 304, height: 360 };

  it("va debajo del ícono cuando entra", () => {
    expect(
      computePanelPosition({
        anchor: { top: 100, bottom: 120, left: 200 },
        panel,
        viewport: { width: 1400, height: 900 },
      }),
    ).toEqual({ top: 124, left: 200, maxHeight: 768 });
  });

  it("va arriba, anclado por abajo, si solo ahí entra", () => {
    expect(
      computePanelPosition({
        anchor: { top: 450, bottom: 470, left: 200 },
        panel,
        viewport: { width: 1400, height: 600 },
      }),
    ).toEqual({ bottom: 154, left: 200, maxHeight: 438 });
  });

  it("si no entra de ningún lado se mete en la ventana, pegado al borde inferior", () => {
    expect(
      computePanelPosition({
        anchor: { top: 300, bottom: 320, left: 200 },
        panel,
        viewport: { width: 1400, height: 500 },
      }),
    ).toEqual({ top: 132, left: 200, maxHeight: 484 });
  });

  it("en una ventana más baja que el panel arranca arriba y limita el alto", () => {
    expect(
      computePanelPosition({
        anchor: { top: 150, bottom: 170, left: 200 },
        panel,
        viewport: { width: 1400, height: 320 },
      }),
    ).toEqual({ top: 8, left: 200, maxHeight: 304 });
  });

  it("no se sale por los costados", () => {
    const leftFor = (left: number) =>
      computePanelPosition({
        anchor: { top: 100, bottom: 120, left },
        panel,
        viewport: { width: 800, height: 900 },
      }).left;
    expect(leftFor(780)).toBe(488);
    expect(leftFor(-20)).toBe(8);
  });
});

// Caso real: si la persona desplaza la página hasta perder de vista la columna, el filtro se cierra.
describe("isAnchorVisible", () => {
  const viewport = { height: 500 };

  it("cuenta como visible aunque asome solo una parte", () => {
    expect(isAnchorVisible({ top: -10, bottom: 10 }, viewport)).toBe(true);
    expect(isAnchorVisible({ top: 495, bottom: 515 }, viewport)).toBe(true);
  });

  it("no es visible si quedó entero arriba o abajo", () => {
    expect(isAnchorVisible({ top: -40, bottom: -20 }, viewport)).toBe(false);
    expect(isAnchorVisible({ top: 520, bottom: 540 }, viewport)).toBe(false);
  });
});

// Caso real: el menú ⋯ de la última columna se abre hacia la izquierda, y el de una barra
// inferior hacia arriba.
describe("computePanelPosition con ubicación pedida", () => {
  const input = {
    anchor: { top: 400, bottom: 420, left: 600, right: 640 },
    panel: { width: 200, height: 100 },
    viewport: { width: 1000, height: 800 },
  };

  it('alinea el borde derecho con "bottom-end"', () => {
    expect(
      computePanelPosition({ ...input, placement: "bottom-end" }),
    ).toMatchObject({ top: 424, left: 440 });
  });

  it('prefiere arriba con "top-start"', () => {
    expect(
      computePanelPosition({ ...input, placement: "top-start" }),
    ).toMatchObject({ bottom: 404, left: 600 });
  });
});

// Caso real: el Tooltip se dibujaba al costado sin mirar si entraba y se salía de la pantalla.
describe("computePanelPosition al costado y centrado", () => {
  const panel = { width: 200, height: 40 };
  const viewport = { width: 1000, height: 600 };
  const anchor = { top: 100, bottom: 120, left: 400, right: 440 };

  it.each([
    ["top", { bottom: 504, left: 320, maxHeight: 88 }],
    ["bottom", { top: 124, left: 320, maxHeight: 468 }],
    ["left", { top: 90, left: 196, maxHeight: 584 }],
    ["right", { top: 90, left: 444, maxHeight: 584 }],
  ] as const)("%s", (placement, esperado) => {
    expect(
      computePanelPosition({ anchor, panel, viewport, placement }),
    ).toEqual(esperado);
  });

  it("pasa al otro costado si en el pedido no entra", () => {
    const enElBorde = { ...anchor, left: 20, right: 60 };
    expect(
      computePanelPosition({
        anchor: enElBorde,
        panel,
        viewport,
        placement: "left",
      }).left,
    ).toBe(64);
  });

  it("en una ventana angosta, sin lugar a los costados, va arriba", () => {
    expect(
      computePanelPosition({
        anchor: { top: 100, bottom: 120, left: 150, right: 190 },
        panel,
        viewport: { width: 360, height: 600 },
        placement: "right",
      }),
    ).toEqual({ bottom: 504, left: 70, maxHeight: 88 });
  });

  it("al costado no se sale por arriba", () => {
    expect(
      computePanelPosition({
        anchor: { ...anchor, top: 0, bottom: 20 },
        panel,
        viewport,
        placement: "left",
      }).top,
    ).toBe(8);
  });
});
