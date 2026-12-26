import { cx } from "../../utils/classNames";
import type { TableColumn } from "./Table";
import styles from "./Table.module.css";

export interface TableCellProps {
  className?: string;
  "data-label"?: string;
}

/**
 * Props de la celda de una columna: su alineación y, para las tarjetas del celular, su nombre.
 * `Table` las usa en sus celdas; con `renderRow` se ponen a mano en cada `<td>`.
 */
export const tableCellProps = <Row>(
  column: Pick<
    TableColumn<Row>,
    "header" | "cardLabel" | "numeric" | "className"
  >,
): TableCellProps => ({
  className: cx(column.numeric && styles.numeric, column.className),
  "data-label":
    (column.cardLabel ??
      (typeof column.header === "string" ? column.header : "")) ||
    undefined,
});
