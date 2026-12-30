import type { MouseEvent } from "react";
import { FOCUSABLE_SELECTOR, getFocusableElements } from "../../utils/focus";
import { Alert, type AlertProps } from "../Alert/Alert";
import { TextLink } from "../TextLink/TextLink";
import styles from "./ErrorSummary.module.css";

export interface FormError {
  /** El `id` del campo, o de un grupo que lo contenga. */
  fieldId: string;
  /** Nombre del campo, tal como se ve en su etiqueta. */
  label: string;
  message: string;
}

export interface ErrorSummaryProps extends Omit<
  AlertProps,
  "tone" | "children"
> {
  /** Un ítem por campo con error; sin errores no se dibuja nada. */
  errors: readonly FormError[];
}

/** Lleva el foco al campo, y no solo el desplazamiento como un enlace a `#id`. */
const focusField = (event: MouseEvent, fieldId: string) => {
  const target = document.getElementById(fieldId);
  if (!target) {
    return;
  }
  event.preventDefault();
  const field = target.matches(FOCUSABLE_SELECTOR)
    ? target
    : getFocusableElements(target)[0];
  (field ?? target).focus();
};

/**
 * Los errores de un formulario largo, arriba de todo, con un enlace que lleva a cada campo. No
 * reemplaza al `error` de cada campo.
 */
export const ErrorSummary = ({
  errors,
  title = "Revisar estos datos",
  ...rest
}: ErrorSummaryProps) =>
  errors.length > 0 && (
    <Alert {...rest} tone="danger" title={title}>
      <ul className={styles.list}>
        {errors.map(({ fieldId, label, message }) => (
          <li key={`${fieldId}-${message}`}>
            <TextLink
              href={`#${fieldId}`}
              className={styles.link}
              onClick={(event) => focusField(event, fieldId)}
            >
              {label}
            </TextLink>
            : {message}
          </li>
        ))}
      </ul>
    </Alert>
  );
