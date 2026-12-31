import type { CSSProperties, HTMLAttributes } from "react";
import { cx } from "../../utils/classNames";
import type { StackGap } from "../Stack/Stack";
import styles from "./Grid.module.css";

export interface GridProps extends HTMLAttributes<HTMLDivElement> {
  /** Ancho mínimo de cada columna; entran todas las que se pueda. */
  minColumnWidth?: string;
  /** Columnas fijas en el celular (menos de 40rem), por ejemplo tres `StatCard` compactas. */
  mobileColumns?: number;
  /** Separación: el número es el del token `--farol-space-N`, como en `Stack`. */
  gap?: StackGap;
}

/** Grilla de elementos parejos (tarjetas, campos): acomoda las columnas según el ancho, sin media queries. */
export const Grid = ({
  minColumnWidth = "12rem",
  mobileColumns,
  gap = 4,
  className,
  style,
  ...rest
}: GridProps) => {
  const variables: Record<`--grid-${string}`, string | number | undefined> = {
    "--grid-min": minColumnWidth,
    "--grid-mobile-columns": mobileColumns,
    "--grid-gap": `var(--farol-space-${gap})`,
  };
  return (
    <div
      {...rest}
      style={{ ...(variables as CSSProperties), ...style }}
      className={cx(
        styles.grid,
        mobileColumns !== undefined && styles.fixedOnMobile,
        className,
      )}
    />
  );
};
