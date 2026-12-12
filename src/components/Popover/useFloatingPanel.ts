import { useLayoutEffect, type RefObject } from "react";
import {
  computePanelPosition,
  isAnchorVisible,
} from "../../utils/panelPosition";
import type { PopoverPlacement } from "./usePopover";

const toPixels = (value: number | undefined) =>
  value === undefined ? "auto" : `${value}px`;

/** Mide el panel y lo ubica junto al disparador, en coordenadas de la ventana. */
function placePanel(
  anchor: HTMLElement,
  panel: HTMLElement,
  placement: PopoverPlacement,
) {
  // Se mide desde la esquina y sin recorte: si no, el ancho y el alto salen achicados.
  Object.assign(panel.style, {
    top: "0px",
    left: "0px",
    bottom: "auto",
    maxHeight: "none",
  });
  const position = computePanelPosition({
    anchor: anchor.getBoundingClientRect(),
    panel: { width: panel.offsetWidth, height: panel.offsetHeight },
    viewport: { width: window.innerWidth, height: window.innerHeight },
    placement,
  });
  Object.assign(panel.style, {
    top: toPixels(position.top),
    bottom: toPixels(position.bottom),
    left: toPixels(position.left),
    maxHeight: toPixels(position.maxHeight),
  });
}

/**
 * Ubica un panel `position: fixed` junto a su disparador y lo hace seguirlo. Al ser fijo no lo
 * recorta un contenedor con scroll (por ejemplo una tabla).
 */
export const useFloatingPanel = (
  isOpen: boolean,
  anchorRef: RefObject<HTMLElement | null>,
  panelRef: RefObject<HTMLElement | null>,
  placement: PopoverPlacement,
  onAnchorHidden: () => void,
) => {
  useLayoutEffect(() => {
    const anchor = anchorRef.current;
    const panel = panelRef.current;
    if (!isOpen || !anchor || !panel) {
      return;
    }
    placePanel(anchor, panel, placement);

    const handleMove = (event: Event) => {
      // El scroll del propio panel no lo mueve.
      if (event.target instanceof Node && panel.contains(event.target)) {
        return;
      }
      const bounds = anchor.getBoundingClientRect();
      if (isAnchorVisible(bounds, { height: window.innerHeight })) {
        placePanel(anchor, panel, placement);
      } else {
        onAnchorHidden();
      }
    };
    window.addEventListener("scroll", handleMove, true);
    window.addEventListener("resize", handleMove);
    return () => {
      window.removeEventListener("scroll", handleMove, true);
      window.removeEventListener("resize", handleMove);
    };
  }, [isOpen, anchorRef, panelRef, placement, onAnchorHidden]);
};
