import { Avatar } from "../Avatar/Avatar";
import {
  DropdownMenu,
  type DropdownMenuItem,
  type DropdownMenuProps,
} from "../DropdownMenu/DropdownMenu";
import styles from "./UserMenu.module.css";

export interface UserMenuProps extends Pick<
  DropdownMenuProps,
  "placement" | "className"
> {
  /** Nombre completo: da las iniciales del avatar y el texto del botón. */
  name: string;
  /** Opciones del menú (perfil, cerrar sesión). */
  items: DropdownMenuItem[];
  /** Nombre accesible del menú; por defecto el del usuario. */
  label?: string;
  /** Con `true` el botón muestra solo el avatar (el nombre sigue siendo su nombre accesible). */
  hideName?: boolean;
}

/**
 * Avatar + nombre + menú de la persona que inició sesión, pensado para el `actions` de la
 * Navbar. Dibuja el botón con los estilos de la librería: no hace falta un `<button>` propio
 * con estilos en línea para el disparador de un DropdownMenu.
 */
export const UserMenu = ({
  name,
  items,
  label = name,
  hideName = false,
  placement = "bottom-end",
  className,
}: UserMenuProps) => (
  <DropdownMenu
    label={label}
    items={items}
    placement={placement}
    className={className}
    trigger={
      <button type="button" className={styles.trigger} aria-label={name}>
        <Avatar name={name} size="sm" />
        {!hideName && <span className={styles.name}>{name}</span>}
        <svg
          className={styles.caret}
          viewBox="0 0 10 6"
          width="10"
          height="6"
          aria-hidden="true"
        >
          <path d="M0 0h10L5 6z" fill="currentColor" />
        </svg>
      </button>
    }
  />
);
