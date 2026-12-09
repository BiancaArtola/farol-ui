// Tono (0–360°) de un color y comparación entre tonos: lógica pura que usa createTheme para
// avisar cuando la marca se confunde con un color de estado.

/** Tono HSL de un hex #rrggbb, en grados. Un gris (sin saturación) devuelve `null`: no tiene tono. */
export const getHue = (hex: string): number | null => {
  const [red, green, blue] = [1, 3, 5].map(
    (start) => parseInt(hex.slice(start, start + 2), 16) / 255,
  );
  const max = Math.max(red, green, blue);
  const delta = max - Math.min(red, green, blue);
  if (delta === 0) {
    return null;
  }
  let sector: number;
  if (max === red) {
    sector = ((green - blue) / delta) % 6;
  } else if (max === green) {
    sector = (blue - red) / delta + 2;
  } else {
    sector = (red - green) / delta + 4;
  }
  return (sector * 60 + 360) % 360;
};

/** Distancia entre dos tonos por el camino más corto del círculo (350° y 10° están a 20°). */
export const hueDistance = (first: number, second: number): number => {
  const difference = Math.abs(first - second) % 360;
  return Math.min(difference, 360 - difference);
};

/** Menos que esto, dos colores se leen como "el mismo" y un botón se confunde con un estado. */
const SIMILAR_HUE_DEGREES = 15;

/**
 * Nombres de los colores de `statusColors` cuyo tono está a menos de `SIMILAR_HUE_DEGREES` del de
 * `color`. Un color idéntico a uno de estado no cuenta: es una elección deliberada (el azul por
 * defecto de Farol es el del estado `info`).
 */
export const findSimilarStatuses = (
  color: string,
  statusColors: Readonly<Record<string, string>>,
): string[] => {
  const hue = getHue(color);
  if (hue === null) {
    return [];
  }
  return Object.entries(statusColors)
    .filter(([, statusColor]) => {
      const statusHue = getHue(statusColor);
      return (
        statusColor.toLowerCase() !== color.toLowerCase() &&
        statusHue !== null &&
        hueDistance(hue, statusHue) < SIMILAR_HUE_DEGREES
      );
    })
    .map(([name]) => name);
};
