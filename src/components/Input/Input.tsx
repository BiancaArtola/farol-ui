import {
  forwardRef,
  type ChangeEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cx } from "../../utils/classNames";
import { applyMask, caretAfterDigits, countDigits } from "../../utils/mask";
import { Field, fieldControlClassName } from "../Field/Field";
import { splitFieldProps, type FieldOwnProps } from "../Field/fieldProps";
import styles from "./Input.module.css";

export interface InputProps
  extends InputHTMLAttributes<HTMLInputElement>, FieldOwnProps {
  /**
   * Máscara de solo dígitos: cada `#` es un dígito y el resto se escribe solo
   * (por ejemplo `"##-########-#"`). El valor del campo incluye los separadores y el campo
   * es de texto: no se combina con `type="number"`.
   */
  mask?: string;
  /**
   * Texto fijo adentro del campo, antes de lo que se escribe ("$"). No es parte del valor. Si
   * aparece y se va mientras se escribe, pasar `""` y no `undefined`: así el campo no se rearma.
   */
  startText?: string;
  /** Texto fijo adentro del campo, al final ("%", "km"). Igual que `startText`. */
  endText?: string;
}

interface AffixesProps {
  id: string;
  startText?: string;
  endText?: string;
  children: ReactNode;
}

/** El recuadro del campo con sus textos fijos. Un clic en ellos lleva el foco al campo. */
const Affixes = ({ id, startText, endText, children }: AffixesProps) => (
  <div
    // El teclado ya llega al campo con Tab: esto es solo una comodidad del mouse.
    role="presentation"
    className={styles.group}
    onMouseDown={(event) => {
      if (event.target instanceof HTMLInputElement) return;
      event.preventDefault();
      event.currentTarget.querySelector("input")?.focus();
    }}
  >
    {startText && <span id={`${id}-start`}>{startText}</span>}
    {children}
    {endText && <span id={`${id}-end`}>{endText}</span>}
  </div>
);

/** Reescribe el valor del input con la máscara sin mover el cursor de su lugar. */
function formatInPlace(input: HTMLInputElement, mask: string) {
  const caret = input.selectionStart;
  const digitsBefore = countDigits(input.value.slice(0, caret ?? undefined));
  input.value = applyMask(input.value, mask);
  if (caret === null) return;
  const position = caretAfterDigits(input.value, digitsBefore);
  input.setSelectionRange(position, position);
}

/** Supr sobre un separador: salta hasta el dígito siguiente, si no la máscara lo repone. */
function skipSeparators(input: HTMLInputElement) {
  const { selectionStart, selectionEnd, value } = input;
  if (selectionStart === null || selectionStart !== selectionEnd) return;
  let position = selectionStart;
  while (position < value.length && !/\d/.test(value.charAt(position))) {
    position += 1;
  }
  input.setSelectionRange(position, position);
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  function Input(props, ref) {
    const { fieldProps, controlProps } = splitFieldProps(props);
    const {
      className,
      mask,
      startText,
      endText,
      value,
      defaultValue,
      onChange,
      onKeyDown,
      ...rest
    } = controlProps;
    // Un input numérico no admite separadores, y sus flechas y signos chocan con la máscara.
    if (mask && rest.type === "number") {
      throw new Error('`mask` no se puede combinar con type="number".');
    }
    const format = (raw: InputProps["value"]) =>
      mask && raw !== undefined ? applyMask(String(raw), mask) : raw;

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
      if (mask) formatInPlace(event.target, mask);
      onChange?.(event);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event);
      if (mask && event.key === "Delete") skipSeparators(event.currentTarget);
    };

    return (
      <Field {...fieldProps}>
        {(accessibilityProps) => {
          const { id } = accessibilityProps;
          // "$" o "%" cambian lo que hay que escribir: el lector de pantalla también los dice.
          const describedBy = [
            startText && `${id}-start`,
            endText && `${id}-end`,
            accessibilityProps["aria-describedby"],
          ]
            .filter(Boolean)
            .join(" ");
          const input = (
            <input
              inputMode={mask ? "numeric" : undefined}
              {...rest}
              {...accessibilityProps}
              aria-describedby={describedBy || undefined}
              value={format(value)}
              defaultValue={format(defaultValue)}
              onChange={mask || onChange ? handleChange : undefined}
              onKeyDown={mask || onKeyDown ? handleKeyDown : undefined}
              ref={ref}
              className={cx(fieldControlClassName, className)}
            />
          );
          return startText !== undefined || endText !== undefined ? (
            <Affixes id={id} startText={startText} endText={endText}>
              {input}
            </Affixes>
          ) : (
            input
          );
        }}
      </Field>
    );
  },
);
