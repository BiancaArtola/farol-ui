// Pila de diálogos abiertos. Cada Modal escucha Escape y Tab en `document`, y los listeners de un
// mismo elemento corren en el orden en que se registraron: con dos abiertos (una confirmación
// sobre un panel lateral), el de abajo recibía primero el Escape y se cerraba también; el
// `stopPropagation` del de arriba no lo evita. Con la pila, solo responde el de arriba.
//
// "Arriba" es el último que se abrió, salvo que sea el padre de otro: un Modal escrito dentro de
// otro Modal queda siempre encima de él. Hace falta porque, si los dos se abren en el mismo
// render, React corre primero el efecto del hijo y el padre se apilaría después.
const openModals: symbol[] = [];
const parentOf = new Map<symbol, symbol | null>();
const focusRecoveryOf = new Map<symbol, () => void>();

const isDescendant = (token: symbol, ancestor: symbol): boolean => {
  let parent = parentOf.get(token) ?? null;
  while (parent) {
    if (parent === ancestor) {
      return true;
    }
    parent = parentOf.get(parent) ?? null;
  }
  return false;
};

/** Le pide al diálogo que quedó arriba que recupere el foco, si lo perdió. */
export const focusTopModal = (): void => {
  const top = openModals[openModals.length - 1];
  if (top) {
    focusRecoveryOf.get(top)?.();
  }
};

/**
 * Suma un diálogo a la pila. `token` lo identifica (estable entre renders) y `parent` es el del
 * Modal que lo contiene, si hay. `recoverFocus` lo usa focusTopModal. Devuelve si está arriba y la función que lo saca.
 */
export const pushModal = (
  token: symbol,
  parent: symbol | null = null,
  recoverFocus: () => void = () => {},
): { isTop: () => boolean; release: () => void } => {
  parentOf.set(token, parent);
  focusRecoveryOf.set(token, recoverFocus);
  // Si ya hay hijos suyos abiertos, va debajo del primero de ellos.
  const firstChild = openModals.findIndex((open) => isDescendant(open, token));
  if (firstChild >= 0) {
    openModals.splice(firstChild, 0, token);
  } else {
    openModals.push(token);
  }
  return {
    isTop: () => openModals[openModals.length - 1] === token,
    release: () => {
      const index = openModals.indexOf(token);
      if (index >= 0) {
        openModals.splice(index, 1);
      }
      parentOf.delete(token);
      focusRecoveryOf.delete(token);
    },
  };
};
