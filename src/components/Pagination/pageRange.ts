export interface PageRange {
  /** La página pedida, corregida para que exista. */
  page: number;
  pageCount: number;
  /** Primera y última fila visibles, empezando en 1. */
  from: number;
  to: number;
}

/** Qué filas se ven en una página. Con `total` 0 hay una página y `from` y `to` valen 0. */
export const getPageRange = (
  page: number,
  pageSize: number,
  total: number,
): PageRange => {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const clampedPage = Math.min(Math.max(1, page), pageCount);
  return {
    page: clampedPage,
    pageCount,
    from: Math.min((clampedPage - 1) * pageSize + 1, total),
    to: Math.min(clampedPage * pageSize, total),
  };
};
