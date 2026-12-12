import {
  forwardRef,
  type ChangeEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
} from "react";
import { cx } from "../../utils/classNames";
import { applyMask, caretAfterDigits, countDigits } from "../../utils/mask";
import { Field, fieldControlClassName } from "../Field/Field";
import { splitFieldProps, type FieldOwnProps } from "../Field/fieldProps";

export interface InputProps
  extends InputHTMLAttributes<HTMLInputElement>, FieldOwnProps {
  /**
   * Máscara de solo dígitos: cada `#` es un dígito y el resto se escribe solo
   * (por ejemplo `"##-########-#"`). El valor del campo incluye los separadores.
   */
  mask?: string;
}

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
      value,
      defaultValue,
      onChange,
      onKeyDown,
      ...rest
    } = controlProps;
    const hasSeparators = mask !== undefined && /[^#]/.test(mask);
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
        {(accessibilityProps) => (
          <input
            inputMode={mask ? "numeric" : undefined}
            {...rest}
            {...accessibilityProps}
            // Un input numérico se vacía al recibir separadores; sin ellos conserva su tipo y
            // con él `min`, `max` y `step`.
            type={hasSeparators && rest.type === "number" ? "text" : rest.type}
            value={format(value)}
            defaultValue={format(defaultValue)}
            onChange={mask || onChange ? handleChange : undefined}
            onKeyDown={mask || onKeyDown ? handleKeyDown : undefined}
            ref={ref}
            className={cx(fieldControlClassName, className)}
          />
        )}
      </Field>
    );
  },
);
