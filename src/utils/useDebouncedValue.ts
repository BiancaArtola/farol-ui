import { useEffect, useState } from "react";

/**
 * Devuelve `value` recién cuando dejó de cambiar durante `delayMs`. Para el buscador de una lista
 * grande: el campo muestra cada tecla y el filtro corre una sola vez, al dejar de escribir.
 */
export const useDebouncedValue = <Value>(
  value: Value,
  delayMs = 250,
): Value => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    // Como función: si el valor fuera una, `setDebounced(value)` la ejecutaría.
    const timer = setTimeout(() => setDebounced(() => value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
};
