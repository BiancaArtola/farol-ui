import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../../utils/classNames";
import type { LinkComponent } from "../../utils/linkComponent";
import type { NavLinkItem } from "../Navbar/Navbar";
import styles from "./BottomNav.module.css";

export interface BottomNavItem extends NavLinkItem {
  /** Ícono (un SVG) arriba del texto. Es decorativo: el nombre lo da `label`. */
  icon: ReactNode;
}

export interface BottomNavProps extends Omit<
  HTMLAttributes<HTMLElement>,
  "children"
> {
  /** Entre dos y cinco: con más, los textos no entran en el celular. */
  items: BottomNavItem[];
  /** Nombre accesible de la navegación. */
  label?: string;
  /** Con qué se dibujan los enlaces, por ejemplo el `Link` de Next. Por defecto, `<a>`. */
  linkComponent?: LinkComponent;
}

/**
 * Secciones de la app fijas abajo, al alcance del pulgar. Solo se ve en pantallas angostas (menos
 * de 40rem): en las demás la navegación va en `Navbar` o `Sidebar`. Para que no tape el final de
 * la página, el contenido lleva `padding-bottom: var(--farol-bottom-nav-height)`.
 */
export const BottomNav = ({
  items,
  label = "Secciones",
  linkComponent: Link = "a",
  className,
  ...rest
}: BottomNavProps) => (
  <nav {...rest} aria-label={label} className={cx(styles.nav, className)}>
    <ul className={styles.list}>
      {items.map((item) => (
        <li key={item.id} className={styles.item}>
          <Link
            href={item.href}
            aria-current={item.isCurrent ? "page" : undefined}
            className={styles.link}
          >
            <span aria-hidden="true" className={styles.icon}>
              {item.icon}
            </span>
            <span className={styles.label}>{item.label}</span>
          </Link>
        </li>
      ))}
    </ul>
  </nav>
);
