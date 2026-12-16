import type { HTMLAttributes } from "react";
import { cx } from "../../utils/classNames";
import { Select } from "../Select/Select";
import { Pagination, type PaginationProps } from "./Pagination";
import { getPageRange } from "./pageRange";
import styles from "./TablePagination.module.css";

export interface TablePaginationState {
  /** Página actual, empezando en 1. */
  page: number;
  pageSize: number;
}

export interface TablePaginationProps
  extends
    Omit<HTMLAttributes<HTMLDivElement>, "children" | "onChange">,
    TablePaginationState,
    Pick<
      PaginationProps,
      "siblings" | "previousLabel" | "nextLabel" | "formatPageLabel"
    > {
  /** Cantidad total de filas, no solo las de esta página. */
  total: number;
  /**
   * Página y tamaño nuevos en una sola llamada (cambiar el tamaño vuelve a la página 1):
   * así quien guarda el estado en la URL navega una sola vez.
   */
  onChange: (state: TablePaginationState) => void;
  pageSizeOptions?: readonly number[];
  pageSizeLabel?: string;
  /** Texto de las filas visibles (traducible). */
  formatRange?: (first: number, last: number, total: number) => string;
  /** Nombre accesible de la navegación entre páginas. */
  paginationLabel?: string;
}

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 25, 50, 100] as const;

const defaultRange = (first: number, last: number, total: number): string =>
  `${first}–${last} de ${total}`;

/**
 * Pie de una `Table` paginada: filas por página, qué filas se ven ("1–25 de 138") y los
 * números de página. Es controlado y no corta las filas: eso lo hace quien lo usa.
 */
export const TablePagination = ({
  page,
  pageSize,
  total,
  onChange,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  pageSizeLabel = "Filas por página",
  formatRange = defaultRange,
  paginationLabel,
  siblings,
  previousLabel,
  nextLabel,
  formatPageLabel,
  className,
  ...rest
}: TablePaginationProps) => {
  if (total <= 0) {
    return null;
  }
  const range = getPageRange(page, pageSize, total);
  // Un tamaño que llega de afuera (la URL) puede no estar en la lista: sin su <option>,
  // el select mostraría otro número del que se está usando.
  const options = [...new Set([...pageSizeOptions, pageSize])].sort(
    (first, second) => first - second,
  );
  return (
    <div {...rest} className={cx(styles.footer, className)}>
      <Select
        label={pageSizeLabel}
        value={pageSize}
        onChange={(event) =>
          onChange({ page: 1, pageSize: Number(event.target.value) })
        }
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </Select>
      <p className={styles.range} aria-live="polite">
        {formatRange(range.from, range.to, total)}
      </p>
      <Pagination
        page={range.page}
        pageCount={range.pageCount}
        onPageChange={(nextPage) => onChange({ page: nextPage, pageSize })}
        siblings={siblings}
        label={paginationLabel}
        previousLabel={previousLabel}
        nextLabel={nextLabel}
        formatPageLabel={formatPageLabel}
      />
    </div>
  );
};
