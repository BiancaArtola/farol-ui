import { parseIsoDate, type IsoDate } from "../DateRangePicker/dateRange";

// Fecha escrita "DD/MM/AAAA" ↔ ISO "AAAA-MM-DD": lógica pura, sin React ni DOM.

export const DATE_TEXT_MASK = "##/##/####";

const DATE_TEXT_PATTERN = /^(\d{2})\/(\d{2})\/(\d{4})$/;

/** "2026-11-03" → "03/11/2026"; vacío si no hay fecha o no existe. */
export const formatDateText = (iso: IsoDate | null): string =>
  iso && parseIsoDate(iso) ? iso.split("-").reverse().join("/") : "";

/** "03/11/2026" → "2026-11-03"; `null` si está incompleta o no existe ("31/02/2026"). */
export const parseDateText = (text: string): IsoDate | null => {
  const match = DATE_TEXT_PATTERN.exec(text.trim());
  if (!match) {
    return null;
  }
  const [, day, month, year] = match;
  const iso = `${year}-${month}-${day}`;
  return parseIsoDate(iso) ? iso : null;
};
