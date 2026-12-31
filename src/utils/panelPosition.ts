// Dónde va un panel flotante (menús, popovers y filtros de columna): lógica pura, sin React ni DOM.

import type { PopoverPlacement } from "../components/Popover/usePopover";

/** Además de las de un panel, las de un `Tooltip`: centrado arriba o abajo, o a un costado. */
export type FloatingPlacement =
  PopoverPlacement | "top" | "bottom" | "left" | "right";

const DEFAULT_GAP = 4;
const VIEWPORT_MARGIN = 8;

/** Posición fija del panel. Anclado por `bottom` crece hacia arriba y no tapa el ícono. */
export interface PanelPosition {
  top?: number;
  bottom?: number;
  left: number;
  maxHeight: number;
}

export interface PanelPositionInput {
  /** Bordes del ícono que abre el panel, relativos a la ventana. */
  /** `right` hace falta para todas las ubicaciones menos las que terminan en "-start". */
  anchor: { top: number; bottom: number; left: number; right?: number };
  panel: { width: number; height: number };
  viewport: { width: number; height: number };
  /** Lado preferido; si ahí no entra se usa el otro. */
  placement?: FloatingPlacement;
  /** Separación entre el ícono y el panel. */
  gap?: number;
}

/** ¿El ícono sigue a la vista, aunque sea en parte? Si no, no hay de dónde colgar el panel. */
export const isAnchorVisible = (
  anchor: { top: number; bottom: number },
  viewport: { height: number },
): boolean => anchor.bottom >= 0 && anchor.top <= viewport.height;

/** Dónde empieza el panel en un eje sin salirse de la ventana. */
const clampStart = (start: number, size: number, viewportSize: number) =>
  Math.max(
    VIEWPORT_MARGIN,
    Math.min(start, viewportSize - size - VIEWPORT_MARGIN),
  );

const preferredLeft = (
  { left, right = left }: PanelPositionInput["anchor"],
  width: number,
  placement: FloatingPlacement,
): number => {
  if (placement.endsWith("-start")) {
    return left;
  }
  return placement.endsWith("-end")
    ? right - width
    : (left + right - width) / 2;
};

/** Al costado, a media altura del disparador; `null` si no entra de ninguno de los dos lados. */
const computeSidePosition = (
  { anchor, panel, viewport }: PanelPositionInput,
  placement: "left" | "right",
  gap: number,
): PanelPosition | null => {
  const { left: anchorLeft, right: anchorRight = anchorLeft } = anchor;
  const toLeft = anchorLeft - gap - panel.width;
  const toRight = anchorRight + gap;
  const fits = (left: number) =>
    left >= VIEWPORT_MARGIN &&
    left + panel.width <= viewport.width - VIEWPORT_MARGIN;
  const left = (
    placement === "left" ? [toLeft, toRight] : [toRight, toLeft]
  ).find(fits);
  if (left === undefined) {
    return null;
  }
  return {
    top: clampStart(
      (anchor.top + anchor.bottom - panel.height) / 2,
      panel.height,
      viewport.height,
    ),
    left,
    maxHeight: viewport.height - 2 * VIEWPORT_MARGIN,
  };
};

/**
 * Del lado pedido si entra (por defecto debajo del ícono); si no, del otro; y si no entra en ningún lado, ocupa la
 * ventana (tapando el ícono) y el resto se recorre con el scroll del propio panel. Desplazar la
 * página no sirve para llegar a lo cortado, porque el panel es fijo y sigue al ícono.
 */
export const computePanelPosition = (
  input: PanelPositionInput,
): PanelPosition => {
  const {
    anchor,
    panel,
    viewport,
    placement = "bottom-start",
    gap = DEFAULT_GAP,
  } = input;
  if (placement === "left" || placement === "right") {
    // En un celular no suele haber lugar al costado: va arriba o abajo, centrado.
    return (
      computeSidePosition(input, placement, gap) ??
      computePanelPosition({ ...input, placement: "top" })
    );
  }
  const left = clampStart(
    preferredLeft(anchor, panel.width, placement),
    panel.width,
    viewport.width,
  );
  const spaceBelow = viewport.height - anchor.bottom - gap - VIEWPORT_MARGIN;
  const spaceAbove = anchor.top - gap - VIEWPORT_MARGIN;
  const below =
    panel.height <= spaceBelow
      ? { top: anchor.bottom + gap, left, maxHeight: spaceBelow }
      : null;
  const above =
    panel.height <= spaceAbove
      ? {
          bottom: viewport.height - anchor.top + gap,
          left,
          maxHeight: spaceAbove,
        }
      : null;
  const fitting = placement.startsWith("top")
    ? (above ?? below)
    : (below ?? above);
  if (fitting) {
    return fitting;
  }
  const maxHeight = viewport.height - 2 * VIEWPORT_MARGIN;
  return {
    top: Math.max(
      VIEWPORT_MARGIN,
      viewport.height - panel.height - VIEWPORT_MARGIN,
    ),
    left,
    maxHeight,
  };
};
