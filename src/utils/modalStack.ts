// Pila de diálogos abiertos. Cada Modal escucha Escape y Tab en `document`, y los listeners de un
// mismo elemento corren en el orden en que se registraron: con dos abiertos (una confirmación
// sobre un panel lateral), el de abajo recibía primero el Escape y se cerraba también; el
// `stopPropagation` del de arriba no lo evita. Con la pila, solo responde el último que se abrió.
const openModals: symbol[] = [];

/** Suma un diálogo a la pila y devuelve la función que lo saca (sin importar el orden). */
export const pushModal = (): { isTop: () => boolean; release: () => void } => {
  const token = Symbol("modal");
  openModals.push(token);
  return {
    isTop: () => openModals[openModals.length - 1] === token,
    release: () => {
      const index = openModals.indexOf(token);
      if (index >= 0) {
        openModals.splice(index, 1);
      }
    },
  };
};
