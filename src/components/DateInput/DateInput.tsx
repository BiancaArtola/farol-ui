import {
  forwardRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
} from "react";
import type { IsoDate } from "../DateRangePicker/dateRange";
import { Input, type InputProps } from "../Input/Input";
import { DATE_TEXT_MASK, formatDateText, parseDateText } from "./dateText";

export interface DateInputProps extends Omit<
  InputProps,
  "value" | "defaultValue" | "onChange" | "mask" | "type"
> {
  /** Fecha elegida, "AAAA-MM-DD", o `null` si no hay. */
  value: IsoDate | null;
  /**
   * Avisa al completar una fecha que existe y, con `null`, al vaciar el campo o al salir (o tocar
   * Enter) con una fecha incompleta o inexistente. Mientras se escribe no avisa.
   */
  onChange: (value: IsoDate | null) => void;
  /** Error de una fecha incompleta o inexistente (traducible). `error` tiene prioridad. */
  invalidMessage?: string;
}

/**
 * Fecha que se escribe "dd/mm/aaaa". A diferencia de `type="date"`, el formato no depende del
 * idioma del navegador y una fecha inexistente se ve y se puede corregir. Con `name`, el
 * formulario envía la fecha en ISO.
 */
export const DateInput = forwardRef<HTMLInputElement, DateInputProps>(
  function DateInput(
    {
      value,
      onChange,
      invalidMessage = "Fecha inválida. Usar dd/mm/aaaa.",
      error,
      name,
      placeholder = "dd/mm/aaaa",
      onBlur,
      onKeyDown,
      ...rest
    },
    ref,
  ) {
    const [text, setText] = useState(() => formatDateText(value));
    const [isInvalid, setIsInvalid] = useState(false);
    const [lastValue, setLastValue] = useState(value);

    // Si la fecha cambia desde afuera (un filtro que se limpia), el texto la sigue. Si es la que
    // se acaba de escribir, el texto queda como está.
    if (value !== lastValue) {
      setLastValue(value);
      if (parseDateText(text) !== value) {
        setText(formatDateText(value));
        setIsInvalid(false);
      }
    }

    const emit = (next: IsoDate | null) => {
      if (next !== value) onChange(next);
    };

    const handleChange = (nextText: string) => {
      setText(nextText);
      setIsInvalid(false);
      const next = parseDateText(nextText);
      if (next || nextText === "") emit(next);
    };

    const validate = () => {
      if (text === "" || parseDateText(text)) return;
      setIsInvalid(true);
      emit(null);
    };

    return (
      <>
        <Input
          autoComplete="off"
          {...rest}
          ref={ref}
          mask={DATE_TEXT_MASK}
          placeholder={placeholder}
          value={text}
          error={error ?? (isInvalid ? invalidMessage : undefined)}
          onChange={(event) => handleChange(event.target.value)}
          onBlur={(event: FocusEvent<HTMLInputElement>) => {
            validate();
            onBlur?.(event);
          }}
          onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
            if (event.key === "Enter") validate();
            onKeyDown?.(event);
          }}
        />
        {name && (
          <input
            type="hidden"
            name={name}
            value={value ?? ""}
            disabled={rest.disabled}
          />
        )}
      </>
    );
  },
);
