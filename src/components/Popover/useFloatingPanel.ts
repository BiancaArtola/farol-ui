import { useLayoutEffect, type RefObject } from "react";
import {
  computePanelPosition,
  isAnchorVisible,
} from "../../utils/panelPosition";
import type { PopoverPlacement } from "./usePopover";

const toPixels = (value: number | undefined) =>
  value === undefined ? "auto" : `${value}px`;

/** ¿Algún contenedor con scroll, o la ventana, tapa por completo al disparador? */
function isAnchorHidden(anchor: HTMLElement): boolean {
  const bounds = anchor.getBoundingClientRect();
  if (!isAnchorVisible(bounds, { height: window.innerHeight })) {
    return true;
  }
  for (let node = anchor.parentElement; node; node = node.parentElement) {
    const { overflow, overflowX, overflowY } = getComputedStyle(node);
    // Cada eje recorta por separado; `overflow` cubre el atajo cuando no viene desglosado.
    const clipsX = clips(overflowX || overflow);
    const clipsY = clips(overflowY || overflow);
    if (!clipsX && !clipsY) {
      continue;
    }
    const box = node.getBoundingClientRect();
    if (
      (clipsY && (bounds.bottom < box.top || bounds.top > box.bottom)) ||
      (clipsX && (bounds.right < box.left || bounds.left > box.right))
    ) {
      return true;
    }
  }
  return false;
}

const clips = (overflow: string) =>
  ["auto", "scroll", "hidden", "clip"].includes(overflow);

interface FloatingPanelOptions {
  /** Toma el ancho del disparador, como la lista de un campo. */
  matchWidth?: boolean;
  /** Separación con el disparador, en píxeles. */
  gap?: number;
}

/** Mide el panel y lo ubica junto al disparador, en coordenadas de la ventana. */
function placePanel(
  anchor: HTMLElement,
  panel: HTMLElement,
  placement: PopoverPlacement,
  { matchWidth, gap }: FloatingPanelOptions,
) {
  // Sin el límite de alto el panel pierde su desplazamiento interno: se guarda y se repone.
  const { scrollTop } = panel;
  if (matchWidth) {
    panel.style.width = `${anchor.offsetWidth}px`;
  }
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
    gap,
  });
  Object.assign(panel.style, {
    top: toPixels(position.top),
    bottom: toPixels(position.bottom),
    left: toPixels(position.left),
    maxHeight: toPixels(position.maxHeight),
  });
  panel.scrollTop = scrollTop;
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
  { matchWidth = false, gap }: FloatingPanelOptions = {},
) => {
  useLayoutEffect(() => {
    const anchor = anchorRef.current;
    const panel = panelRef.current;
    if (!isOpen || !anchor || !panel) {
      return;
    }
    placePanel(anchor, panel, placement, { matchWidth, gap });

    const handleMove = (event?: Event) => {
      // El scroll del propio panel no lo mueve.
      if (event?.target instanceof Node && panel.contains(event.target)) {
        return;
      }
      // Se oculta en vez de cerrarse: así no se pierde lo que se estaba escribiendo adentro.
      const isHidden = isAnchorHidden(anchor);
      panel.style.visibility = isHidden ? "hidden" : "";
      if (!isHidden) {
        placePanel(anchor, panel, placement, { matchWidth, gap });
      }
    };
    window.addEventListener("scroll", handleMove, true);
    window.addEventListener("resize", handleMove);
    // El contenido puede cambiar de tamaño con el panel abierto.
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => handleMove());
    observer?.observe(panel);
    // Y también la página: algo que aparece o se va más arriba corre al disparador.
    observer?.observe(document.body);
    return () => {
      window.removeEventListener("scroll", handleMove, true);
      window.removeEventListener("resize", handleMove);
      observer?.disconnect();
    };
  }, [isOpen, anchorRef, panelRef, placement, matchWidth, gap]);
};
