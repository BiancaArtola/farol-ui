import type { DetailsHTMLAttributes, ReactNode } from "react";
import { cx } from "../../utils/classNames";
import styles from "./Disclosure.module.css";

export interface DisclosureProps extends DetailsHTMLAttributes<HTMLDetailsElement> {
  /** Lo que se ve siempre y abre o cierra el resto. */
  summary: ReactNode;
  children: ReactNode;
}

/**
 * Un detalle plegado, con el `<details>` nativo: no necesita JavaScript y sirve en un Server
 * Component. Para varias secciones con título, `Accordion`.
 */
export const Disclosure = ({
  summary,
  children,
  className,
  ...rest
}: DisclosureProps) => (
  <details {...rest} className={cx(styles.disclosure, className)}>
    <summary className={styles.summary}>{summary}</summary>
    <div className={styles.content}>{children}</div>
  </details>
);
