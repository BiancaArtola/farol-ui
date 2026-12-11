import type { HTMLAttributes } from "react";
import { cx } from "../../utils/classNames";
import styles from "./Stack.module.css";

export const STACK_DIRECTIONS = ["column", "row"] as const;
export type StackDirection = (typeof STACK_DIRECTIONS)[number];

/** Separación: el número es el del token `--farol-space-N`. */
export const STACK_GAPS = [1, 2, 3, 4, 5, 6] as const;
export type StackGap = (typeof STACK_GAPS)[number];

export const STACK_ALIGNS = ["start", "center", "end", "stretch"] as const;
export type StackAlign = (typeof STACK_ALIGNS)[number];

export const STACK_JUSTIFIES = ["start", "center", "end", "between"] as const;
export type StackJustify = (typeof STACK_JUSTIFIES)[number];

export interface StackProps extends HTMLAttributes<HTMLDivElement> {
  direction?: StackDirection;
  gap?: StackGap;
  /** Alineación en el eje transversal. */
  align?: StackAlign;
  /** Distribución en el eje principal. */
  justify?: StackJustify;
  /** Permite que los hijos pasen a otra línea cuando no entran. */
  isWrapped?: boolean;
}

/** Apila a sus hijos con una separación de los tokens, sin repetir `display: flex` en cada pantalla. */
export const Stack = ({
  direction = "column",
  gap = 3,
  align = "stretch",
  justify = "start",
  isWrapped = false,
  className,
  ...rest
}: StackProps) => (
  <div
    {...rest}
    className={cx(
      styles.stack,
      styles[direction],
      styles[`gap${gap}`],
      styles[`align-${align}`],
      styles[`justify-${justify}`],
      isWrapped && styles.wrapped,
      className,
    )}
  />
);
