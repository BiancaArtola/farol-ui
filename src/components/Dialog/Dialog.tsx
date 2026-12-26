import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { Alert } from "../Alert/Alert";
import { Button } from "../Button/Button";
import { Input } from "../Input/Input";
import { Modal } from "../Modal/Modal";
import { Stack } from "../Stack/Stack";

/** Un texto si la acción falló; nada si salió bien. */
export type ConfirmResult = string | null | undefined | void;

export interface ConfirmOptions {
  /** Qué pasa si se confirma. */
  message: ReactNode;
  title?: string;
  confirmLabel?: string;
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
}

export interface DialogLabels {
  cancel: string;
  confirmTitle: string;
  confirm: string;
  promptTitle: string;
  accept: string;
  close: string;
  actionErrorTitle: string;
  actionError: string;
}

const DEFAULT_LABELS: DialogLabels = {
  cancel: "Cancelar",
  confirmTitle: "Confirmar",
  confirm: "Confirmar",
  promptTitle: "Ingresar un dato",
  accept: "Aceptar",
  close: "Cerrar",
  actionErrorTitle: "No se pudo completar",
  actionError: "Ocurrió un error inesperado. Probar de nuevo.",
};

export interface DialogApi {
  /** Resuelve `true` si se confirma y `false` si se cancela, con Escape o clic afuera. */
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  /** Resuelve el texto ingresado, o `null` si se cancela. */
  prompt: (options: PromptOptions) => Promise<string | null>;
}

type DialogRequest =
  | {
      kind: "confirm";
      options: ConfirmOptions;
      settle: (isAccepted: boolean) => void;
    }
  | {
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
  const text = { ...DEFAULT_LABELS, ...labels };
  const formId = useId();
  const [request, setRequest] = useState<DialogRequest | null>(null);
  const [value, setValue] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  // Referencia a la solicitud vigente: permite resolverla una sola vez y cancelar la
  // anterior si llega otra mientras hay un diálogo abierto.
  const requestRef = useRef<DialogRequest | null>(null);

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
  // Al deshabilitarse mientras espera, el botón pierde el foco: si la acción falló, vuelve a él
  // para reintentar con el teclado.
  const confirmButtonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (actionError) {
      confirmButtonRef.current?.focus();
    }
  }, [actionError]);
  // Con la acción en curso no se puede cancelar: ya se está haciendo.
  const cancelIfIdle = () => {
    if (!isPending) {
      cancel();
    }
  };

  const open = useCallback(
    (next: DialogRequest) => {
      cancel();
      requestRef.current = next;
      setIsPending(false);
      setActionError(null);
      setValue(next.kind === "prompt" ? (next.options.initialValue ?? "") : "");
      setRequest(next);
    },
    [cancel],
  );

  const api = useMemo<DialogApi>(
    () => ({
      confirm: (options) =>
        new Promise<boolean>((settle) =>
          open({ kind: "confirm", options, settle }),
        ),
      prompt: (options) =>
        new Promise<string | null>((settle) =>
          open({ kind: "prompt", options, settle }),
        ),
    }),
    [open],
  );

  const runAction = async (
    current: DialogRequest,
    action: NonNullable<ConfirmOptions["onConfirm"]>,
  ) => {
    if (isPending) {
      return;
    }
    setIsPending(true);
    setActionError(null);
    let failure: ConfirmResult;
    try {
      failure = await action();
    } catch (error) {
      console.error(error);
      failure = text.actionError;
    }
    // Otra solicitud pudo reemplazar a esta mientras tanto: su diálogo no se toca.
    if (requestRef.current !== current) {
      return;
    }
    setIsPending(false);
    if (failure) {
      setActionError(failure);
      return;
    }
    finish(true);
  };

  const accept = (event: FormEvent) => {
    event.preventDefault();
    const current = requestRef.current;
    if (current?.kind === "confirm" && current.options.onConfirm) {
      void runAction(current, current.options.onConfirm);
      return;
    }
    finish(true, value);
  };

  const isPrompt = request?.kind === "prompt";
  const options = request?.options;
  const isDanger = request?.kind === "confirm" && request.options.isDanger;

  return (
    <DialogContext.Provider value={api}>
      {children}
      <Modal
        open={request !== null}
        onClose={cancelIfIdle}
        title={
          options?.title ?? (isPrompt ? text.promptTitle : text.confirmTitle)
        }
        closeLabel={text.close}
        initialFocus={isPrompt ? "first-field" : "first"}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={cancelIfIdle}
              disabled={isPending}
            >
              {text.cancel}
            </Button>
            <Button
              ref={confirmButtonRef}
              type="submit"
              form={formId}
              variant={isDanger ? "danger" : "primary"}
              isLoading={isPending}
            >
              {options?.confirmLabel ?? (isPrompt ? text.accept : text.confirm)}
            </Button>
          </>
        }
      >
        <form id={formId} onSubmit={accept}>
          {request?.kind === "prompt" ? (
            <Input
              label={request.options.message}
              value={value}
              placeholder={request.options.placeholder}
              onChange={(event) => setValue(event.target.value)}
            />
          ) : (
            <Stack gap={3}>
              {/* Un <p> no admite listas ni otros bloques adentro. */}
              {typeof options?.message === "string" ? (
                <p>{options.message}</p>
              ) : (
                <div>{options?.message}</div>
              )}
              {actionError && (
                <Alert tone="danger" title={text.actionErrorTitle}>
                  {actionError}
                </Alert>
              )}
            </Stack>
          )}
        </form>
      </Modal>
    </DialogContext.Provider>
  );
};

export const useDialog = (): DialogApi => useContext(DialogContext);
