import { useTheme } from "../../theme/ThemeProvider";
import { Button, type ButtonProps } from "../Button/Button";

export interface ThemeToggleProps extends Omit<
  ButtonProps,
  "children" | "onClick" | "isLoading"
> {
  /** Lo que dice con el tema claro puesto. */
  toDarkLabel?: string;
  /** Lo que dice con el tema oscuro puesto. */
  toLightLabel?: string;
}

const SUN =
  "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4";
const MOON = "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z";

/**
 * Botón que alterna entre claro y oscuro. Va dentro de `ThemeProvider`, que recuerda la elección.
 * Por defecto es solo el ícono; con `iconOnly={false}` lleva también el texto.
 */
export const ThemeToggle = ({
  toDarkLabel = "Cambiar a modo oscuro",
  toLightLabel = "Cambiar a modo claro",
  variant = "ghost",
  iconOnly = true,
  title,
  "aria-label": ariaLabel,
  ...rest
}: ThemeToggleProps) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const label = isDark ? toLightLabel : toDarkLabel;

  return (
    <Button
      {...rest}
      variant={variant}
      iconOnly={iconOnly}
      aria-label={ariaLabel ?? (iconOnly ? label : undefined)}
      title={title ?? (iconOnly ? label : undefined)}
      onClick={toggleTheme}
    >
      <svg
        viewBox="0 0 24 24"
        width="1.25em"
        height="1.25em"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d={isDark ? SUN : MOON} />
      </svg>
      {!iconOnly && label}
    </Button>
  );
};
