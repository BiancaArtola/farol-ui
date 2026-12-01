// Pila de diálogos abiertos. Cada Modal escucha Escape y Tab en `document`, y los listeners de un
// mismo elemento corren en el orden en que se registraron: con dos abiertos (una confirmación
// sobre un panel lateral), el de abajo recibía primero el Escape y se cerraba también; el
// `stopPropagation` del de arriba no lo evita. Con la pila, solo responde el de arriba.
//
// "Arriba" es el último que se abrió, salvo que sea el padre de otro: un Modal escrito dentro de
// otro Modal queda siempre encima de él. Hace falta porque, si los dos se abren en el mismo
// render, React corre primero el efecto del hijo y el padre se apilaría después.
//
// La misma pila decide qué se pinta encima: el orden en el DOM no sirve, porque en ese caso el
// padre queda después de su hijo y lo taparía.
interface ModalHandlers {
  /** Toma el foco, si el diálogo no lo tiene. */
  recoverFocus?: () => void;
  /** Recibe su posición en la pila (0 es el de más abajo) cada vez que la pila cambia. */
  setLayer?: (layer: number) => void;
}

const openModals: symbol[] = [];
const parentOf = new Map<symbol, symbol | null>();
const handlersOf = new Map<symbol, ModalHandlers>();

// Eventos que un diálogo ya usó. Con una tecla real, React puede sacar al de arriba antes de que
// corra el listener del siguiente, que entonces ya se ve arriba y reaccionaría al mismo Escape.
const claimedEvents = new WeakSet<object>();

const updateLayers = (): void => {
  openModals.forEach((token, layer) =>
    handlersOf.get(token)?.setLayer?.(layer),
  );
};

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
    handlersOf.get(top)?.recoverFocus?.();
  }
};

/**
 * Suma un diálogo a la pila. `token` lo identifica (estable entre renders) y `parent` es el del
 * Modal que lo contiene, si hay. Devuelve si está arriba, la función que lo saca y `claim`, que
 * dice si este diálogo puede usar un evento: solo si está arriba y nadie lo usó antes.
 */
export const pushModal = (
  token: symbol,
  parent: symbol | null = null,
  handlers: ModalHandlers = {},
): {
  isTop: () => boolean;
  claim: (event: object) => boolean;
  release: () => void;
} => {
  parentOf.set(token, parent);
  handlersOf.set(token, handlers);
  // Si ya hay hijos suyos abiertos, va debajo del primero de ellos.
  const firstChild = openModals.findIndex((open) => isDescendant(open, token));
  if (firstChild >= 0) {
    openModals.splice(firstChild, 0, token);
  } else {
    openModals.push(token);
  }
  updateLayers();
  const isTop = () => openModals[openModals.length - 1] === token;
  return {
    isTop,
    claim: (event) => {
      if (!isTop() || claimedEvents.has(event)) {
        return false;
      }
      claimedEvents.add(event);
      return true;
    },
    release: () => {
      const index = openModals.indexOf(token);
      if (index >= 0) {
        openModals.splice(index, 1);
      }
      parentOf.delete(token);
      handlersOf.delete(token);
      updateLayers();
    },
  };
};
