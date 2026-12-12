/** Cada uno de estos en la máscara es un lugar para un dígito; el resto son separadores. */
const DIGIT_SLOT = "#";
const NOT_DIGITS = /\D/g;

export const countDigits = (value: string): number =>
  value.replace(NOT_DIGITS, "").length;

/**
 * Acomoda los dígitos de `value` en `mask` y descarta lo que no sea dígito o no entre.
 * Un separador se escribe recién cuando llega el dígito que le sigue, así borrar desde el
 * final nunca queda trabado en un guion.
 *
 * La máscara no puede tener dígitos fijos: al volver a formatear se confundirían con los
 * escritos por la persona.
 */
export function applyMask(value: string, mask: string): string {
  if (/\d/.test(mask)) {
    throw new Error(`La máscara "${mask}" no puede tener dígitos fijos.`);
  }
  const digits = value.replace(NOT_DIGITS, "");
  let result = "";
  let separators = "";
  let used = 0;
  for (const slot of mask) {
    if (used === digits.length) break;
    if (slot === DIGIT_SLOT) {
      result += separators + digits[used];
      separators = "";
      used += 1;
    } else {
      separators += slot;
    }
  }
  return result;
}

/** Posición del cursor justo después del dígito número `count` (para no saltar al final). */
export function caretAfterDigits(masked: string, count: number): number {
  let seen = 0;
  for (let i = 0; i < masked.length && seen < count; i += 1) {
    if (/\d/.test(masked.charAt(i))) seen += 1;
    if (seen === count) return i + 1;
  }
  return count === 0 ? 0 : masked.length;
}
