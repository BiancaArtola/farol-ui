import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Button } from "../Button/Button";
import {
  ConfirmDialog,
  type ConfirmResult,
} from "../ConfirmDialog/ConfirmDialog";
import { Input } from "../Input/Input";
import { Modal } from "../Modal/Modal";
import { watchPressedControl } from "../../utils/pressedControl";
import { DEFAULT_DIALOG_LABELS, type DialogLabels } from "./labels";

export interface ConfirmOptions {
  /** Qué pasa si se confirma. */
  message: ReactNode;
  title?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /**
   * La acción confirmada. El diálogo queda abierto, con el botón ocupado, hasta que termina. Si
   * devuelve un texto, falló: se muestra y se puede reintentar o cancelar. Si lanza un error se
   * muestra `labels.actionError`, no el mensaje técnico, que va a la consola.
   */
  onConfirm?: () => ConfirmResult | Promise<ConfirmResult>;
  /** Acción destructiva: el botón de confirmar usa la variante de peligro. */
  isDanger?: boolean;
}

export interface PromptOptions {
  message: string;
  title?: string;
  initialValue?: string;
  placeholder?: string;
  confirmLabel?: string;
  cancelLabel?: string;
}

export interface DialogApi {
  /** Resuelve `true` si se confirma y `false` si se cancela, con Escape o clic afuera. */
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  /** Resuelve el texto ingresado, o `null` si se cancela. */
  prompt: (options: PromptOptions) => Promise<string | null>;
}

type DialogRequest =
  | {
      id: number;
      kind: "confirm";
      options: ConfirmOptions;
      settle: (isAccepted: boolean) => void;
    }
  | {
      id: number;
      kind: "prompt";
      options: PromptOptions;
      settle: (text: string | null) => void;
    };

// Sin provider (tests de componentes sueltos) se comporta como "cancelar": no se cuelga.
const DialogContext = createContext<DialogApi>({
  confirm: async () => false,
  prompt: async () => null,
});

export interface DialogProviderProps {
  children: ReactNode;
  /** Textos de los botones y títulos por defecto (cambiarlos para traducir). */
  labels?: Partial<DialogLabels>;
}

/**
 * Reemplaza `confirm()` y `prompt()` nativos: `await confirm({ message })` abre un
 * `Modal` de la app y resuelve cuando la persona decide.
 */
export const DialogProvider = ({ children, labels }: DialogProviderProps) => {
  const text = { ...DEFAULT_DIALOG_LABELS, ...labels };
  const [request, setRequest] = useState<DialogRequest | null>(null);
  const [value, setValue] = useState("");
  // Referencia a la solicitud vigente: permite resolverla una sola vez y cancelar la
  // anterior si llega otra mientras hay un diálogo abierto.
  const requestRef = useRef<DialogRequest | null>(null);
  const lastId = useRef(0);
  // Sus diálogos se montan recién al abrirse, después del clic que hay que recordar.
  useEffect(watchPressedControl, []);

  // Única vía para cerrar: acepta o cancela la solicitud vigente, una sola vez.
  const finish = useCallback((isAccepted: boolean, text = "") => {
    const current = requestRef.current;
    if (!current) {
      return;
    }
    requestRef.current = null;
    setRequest(null);
    if (current.kind === "confirm") {
      current.settle(isAccepted);
    } else {
      current.settle(isAccepted ? text : null);
    }
  }, []);
  const cancel = useCallback(() => finish(false), [finish]);

  const open = useCallback(
    (next: DialogRequest) => {
      cancel();
      requestRef.current = next;
      setValue(next.kind === "prompt" ? (next.options.initialValue ?? "") : "");
      setRequest(next);
    },
    [cancel],
  );

  const api = useMemo<DialogApi>(
    () => ({
      confirm: (options) =>
        new Promise<boolean>((settle) =>
          open({ id: ++lastId.current, kind: "confirm", options, settle }),
        ),
      prompt: (options) =>
        new Promise<string | null>((settle) =>
          open({ id: ++lastId.current, kind: "prompt", options, settle }),
        ),
    }),
    [open],
  );

  const runConfirm = async (
    current: DialogRequest,
    action: ConfirmOptions["onConfirm"],
  ) => {
    const failure = await action?.();
    // Otra solicitud pudo reemplazar a esta mientras tanto: su diálogo no se toca.
    if (!failure && requestRef.current === current) {
      finish(true);
    }
    return failure;
  };

  return (
    <DialogContext.Provider value={api}>
      {children}
      {request?.kind === "confirm" && (
        <ConfirmDialog
          // Una solicitud que reemplaza a otra no hereda su espera ni su error.
          key={request.id}
          open
          title={request.options.title ?? text.confirmTitle}
          confirmLabel={request.options.confirmLabel}
          cancelLabel={request.options.cancelLabel}
          isDanger={request.options.isDanger}
          labels={labels}
          onCancel={cancel}
          onConfirm={() => runConfirm(request, request.options.onConfirm)}
        >
          {request.options.message}
        </ConfirmDialog>
      )}
      {request?.kind === "prompt" && (
        <Modal
          key={request.id}
          open
          onClose={cancel}
          onSubmit={() => finish(true, value)}
          title={request.options.title ?? text.promptTitle}
          closeLabel={text.close}
          initialFocus="first-field"
          footer={
            <>
              <Button variant="secondary" onClick={cancel}>
                {request.options.cancelLabel ?? text.cancel}
              </Button>
              <Button type="submit">
                {request.options.confirmLabel ?? text.accept}
              </Button>
            </>
          }
        >
          <Input
            label={request.options.message}
            value={value}
            placeholder={request.options.placeholder}
            onChange={(event) => setValue(event.target.value)}
          />
        </Modal>
      )}
    </DialogContext.Provider>
  );
};

export const useDialog = (): DialogApi => useContext(DialogContext);
