/** Borde izquierdo y derecho de un elemento en pantalla (lo que da getBoundingClientRect). */
export interface HorizontalEdges {
  left: number;
  right: number;
}

/**
 * Cuánto correr el `scrollLeft` de la lista para que la pestaña quede a la vista: 0 si ya se ve.
 * Si la pestaña es más ancha que la lista, se muestra desde su comienzo.
 */
export const getTabScrollDelta = (
  list: HorizontalEdges,
  tab: HorizontalEdges,
): number => {
  const hiddenBefore = tab.left - list.left;
  if (hiddenBefore < 0) {
    return hiddenBefore;
  }
  const hiddenAfter = tab.right - list.right;
  return hiddenAfter > 0 ? Math.min(hiddenAfter, hiddenBefore) : 0;
};
