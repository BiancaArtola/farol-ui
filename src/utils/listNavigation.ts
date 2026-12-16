// Navegación con teclado de una lista de opciones (menú, combobox): flechas para moverse
// (dando la vuelta en los extremos), Inicio/Fin para ir a los extremos, saltando los ítems
// deshabilitados. Sigue los patrones WAI-ARIA "Menu" y "Combobox".
export interface ListTarget {
  disabled?: boolean;
}

const LIST_NAVIGATION_KEYS = ["ArrowDown", "ArrowUp", "Home", "End"] as const;
export type ListNavigationKey = (typeof LIST_NAVIGATION_KEYS)[number];

export const isListNavigationKey = (key: string): key is ListNavigationKey =>
  LIST_NAVIGATION_KEYS.some((navigationKey) => navigationKey === key);

/** Posición del ítem al que hay que mover el foco, o -1 si no hay ninguno habilitado. */
export const getNextEnabledIndex = (
  items: ListTarget[],
  currentIndex: number,
  key: ListNavigationKey,
): number => {
  const enabledIndexes = items.flatMap((item, index) =>
    item.disabled ? [] : [index],
  );
  if (enabledIndexes.length === 0) {
    return -1;
  }
  const position = enabledIndexes.indexOf(currentIndex);

  switch (key) {
    case "Home":
      return enabledIndexes[0];
    case "End":
      return enabledIndexes[enabledIndexes.length - 1];
    case "ArrowDown":
      return enabledIndexes[(position + 1) % enabledIndexes.length];
    case "ArrowUp":
      // Sin ítem enfocado (position -1), ArrowUp va al último, no al penúltimo.
      return enabledIndexes[
        position === -1
          ? enabledIndexes.length - 1
          : (position - 1 + enabledIndexes.length) % enabledIndexes.length
      ];
  }
};

export interface TypeaheadTarget extends ListTarget {
  /** Texto del ítem: con lo que se compara lo que escribe la persona. */
  text: string;
}

/** ¿Es una tecla que escribe un carácter (y no Enter, una flecha, ni una combinación con Ctrl, Alt o Meta)? */
export const isTypeaheadKey = (event: {
  key: string;
  ctrlKey: boolean;
  altKey: boolean;
  metaKey: boolean;
}): boolean =>
  event.key.length === 1 && !event.ctrlKey && !event.altKey && !event.metaKey;

const normalize = (text: string) =>
  text.trim().toLocaleLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

/**
 * Búsqueda escribiendo (patrón WAI-ARIA "Menu"): el ítem habilitado cuyo texto empieza con lo
 * escrito, ignorando mayúsculas y tildes. Con una sola letra repetida ("g", "gg"…) recorre los que
 * empiezan con ella, uno por vez; con varias letras distintas busca desde el ítem actual.
 * Devuelve -1 si ninguno coincide.
 */
export const getTypeaheadIndex = (
  items: TypeaheadTarget[],
  currentIndex: number,
  query: string,
): number => {
  const wanted = normalize(query);
  if (wanted === "" || items.length === 0) {
    return -1;
  }
  const isRepeatedLetter = [...wanted].every((letter) => letter === wanted[0]);
  const needle = isRepeatedLetter ? wanted[0] : wanted;
  // Con letras repetidas se arranca después del ítem actual; con una palabra, en el actual.
  const start = isRepeatedLetter ? currentIndex + 1 : Math.max(currentIndex, 0);
  for (let step = 0; step < items.length; step += 1) {
    const index = (start + step) % items.length;
    const item = items[index];
    if (!item.disabled && normalize(item.text).startsWith(needle)) {
      return index;
    }
  }
  return -1;
};
