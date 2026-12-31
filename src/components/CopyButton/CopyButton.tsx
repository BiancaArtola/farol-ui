import { useEffect, useRef, useState } from "react";
import { Button, type ButtonProps } from "../Button/Button";
import styles from "./CopyButton.module.css";

const RESULT_VISIBLE_MS = 2000;

export interface CopyButtonProps extends Omit<
  ButtonProps,
  "children" | "value" | "onClick" | "isLoading"
> {
  /** Lo que se copia al portapapeles. */
  value: string;
  /** Texto del botón; con `iconOnly`, su nombre accesible. */
  label?: string;
  /** Lo que dice el botón, y se anuncia, apenas se copió. */
  copiedLabel?: string;
  /** Lo que dice si el navegador no dejó copiar. */
  errorLabel?: string;
  onCopied?: () => void;
  /** El navegador negó el portapapeles: conviene mostrar el texto para copiarlo a mano. */
  onCopyError?: (error: unknown) => void;
}

type CopyResult = "copied" | "failed";

const ICON_PATHS: Record<CopyResult | "idle", string> = {
  idle: "M9 9h11v11H9zM5 15H4V4h11v1",
  copied: "M5 13l4 4L19 7",
  failed: "M6 6l12 12M18 6L6 18",
};

const CopyIcon = ({ state }: { state: CopyResult | "idle" }) => (
  <svg
    viewBox="0 0 24 24"
    width="1em"
    height="1em"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d={ICON_PATHS[state]} />
  </svg>
);

/** Copia un texto (un código, un enlace) y avisa en el mismo botón si se pudo. */
export const CopyButton = ({
  value,
  label = "Copiar",
  copiedLabel = "Copiado",
  errorLabel = "No se pudo copiar",
  onCopied,
  onCopyError,
  variant = "secondary",
  iconOnly = false,
  title,
  "aria-label": ariaLabel,
  ...rest
}: CopyButtonProps) => {
  // Con el valor al que corresponde: si cambia, el "Copiado" del anterior ya no vale.
  const [last, setLast] = useState<{ value: string; result: CopyResult }>();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const show = (result: CopyResult) => {
    clearTimeout(timer.current);
    setLast({ value, result });
    timer.current = setTimeout(() => setLast(undefined), RESULT_VISIBLE_MS);
  };

  const copy = async () => {
    try {
      // En una página sin HTTPS `navigator.clipboard` no existe: también termina en el error.
      await navigator.clipboard.writeText(value);
    } catch (error) {
      show("failed");
      onCopyError?.(error);
      return;
    }
    show("copied");
    onCopied?.();
  };

  const state = last?.value === value ? last.result : "idle";
  const text = { idle: label, copied: copiedLabel, failed: errorLabel }[state];

  return (
    <span className={styles.anchor}>
      <Button
        {...rest}
        variant={variant}
        iconOnly={iconOnly}
        aria-label={ariaLabel ?? (iconOnly ? label : undefined)}
        title={title ?? (iconOnly ? text : undefined)}
        onClick={() => void copy()}
      >
        <CopyIcon state={state} />
        {!iconOnly && text}
      </Button>
      {/* Siempre montado: un lector de pantalla solo anuncia lo que cambia en algo que ya estaba. */}
      <span role="status" className={styles.status}>
        {state === "idle" ? "" : text}
      </span>
    </span>
  );
};
