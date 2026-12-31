// Dónde va un panel flotante (menús, popovers y filtros de columna): lógica pura, sin React ni DOM.

import type { PopoverPlacement } from "../components/Popover/usePopover";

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
  /** `right` solo hace falta para las ubicaciones que terminan en "-end". */
  anchor: { top: number; bottom: number; left: number; right?: number };
  panel: { width: number; height: number };
  viewport: { width: number; height: number };
  /** Lado preferido; si ahí no entra se usa el otro. */
  placement?: PopoverPlacement;
  /** Separación entre el ícono y el panel. */
  gap?: number;
}

/** ¿El ícono sigue a la vista, aunque sea en parte? Si no, no hay de dónde colgar el panel. */
export const isAnchorVisible = (
  anchor: { top: number; bottom: number },
  viewport: { height: number },
): boolean => anchor.bottom >= 0 && anchor.top <= viewport.height;

/**
 * Del lado pedido si entra (por defecto debajo del ícono); si no, del otro; y si no entra en ningún lado, ocupa la
 * ventana (tapando el ícono) y el resto se recorre con el scroll del propio panel. Desplazar la
 * página no sirve para llegar a lo cortado, porque el panel es fijo y sigue al ícono.
 */
export const computePanelPosition = ({
  anchor,
  panel,
  viewport,
  placement = "bottom-start",
  gap = DEFAULT_GAP,
}: PanelPositionInput): PanelPosition => {
  const maxLeft = viewport.width - panel.width - VIEWPORT_MARGIN;
  const preferredLeft = placement.endsWith("-end")
    ? (anchor.right ?? anchor.left) - panel.width
    : anchor.left;
  const left = Math.max(VIEWPORT_MARGIN, Math.min(preferredLeft, maxLeft));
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
