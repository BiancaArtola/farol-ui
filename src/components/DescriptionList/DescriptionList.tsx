import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../../utils/classNames";
import type { StatusTone } from "../../utils/tones";
import styles from "./DescriptionList.module.css";

export const DESCRIPTION_LIST_LAYOUTS = ["rows", "inline"] as const;
export type DescriptionListLayout = (typeof DESCRIPTION_LIST_LAYOUTS)[number];

export interface DescriptionItem {
  id: string;
  label: ReactNode;
  value: ReactNode;
  /** Un dato secundario del valor, más chico. */
  hint?: ReactNode;
  /** Color del valor. El color no se anuncia: el dato tiene que entenderse sin él. */
  tone?: StatusTone;
}

export interface DescriptionListProps extends Omit<
  HTMLAttributes<HTMLDListElement>,
  "children"
> {
  items: readonly DescriptionItem[];
  /** "rows": un dato por fila, con el valor a la derecha. "inline": varios por fila, en un recuadro. */
  layout?: DescriptionListLayout;
}

/** Pares de dato y valor ("Categoría: C") con el `<dl>` nativo. Para una sola cifra destacada, `StatCard`. */
export const DescriptionList = ({
  items,
  layout = "rows",
  className,
  ...rest
}: DescriptionListProps) => (
  <dl {...rest} className={cx(styles.list, styles[layout], className)}>
    {items.map(({ id, label, value, hint, tone }) => (
      <div key={id} className={styles.item}>
        <dt className={styles.label}>{label}</dt>
        <dd className={styles.detail}>
          <span className={cx(styles.value, tone && styles[tone])}>
            {value}
          </span>
          {hint && <span className={styles.hint}>{hint}</span>}
        </dd>
      </div>
    ))}
  </dl>
);
