import { useEffect, useRef, useState, type ReactNode } from "react";
import { Alert } from "../Alert/Alert";
import { Button } from "../Button/Button";
import { DEFAULT_DIALOG_LABELS, type DialogLabels } from "../Dialog/labels";
import { Modal } from "../Modal/Modal";
import { Stack } from "../Stack/Stack";

/** Un texto si la acción falló; nada si salió bien. */
export type ConfirmResult = string | null | undefined | void;

export interface ConfirmDialogProps {
  open: boolean;
  /** Se canceló: con el botón, con Escape o con un clic afuera. */
  onCancel: () => void;
  /**
   * La acción confirmada. Mientras no termina, el botón queda ocupado y no se puede cancelar. Si
   * devuelve un texto, falló: se muestra y se puede reintentar. Si lanza un error se muestra
   * `labels.actionError`, no el mensaje técnico, que va a la consola. Si sale bien, cerrar el
   * diálogo (`open`) es de quien lo usa.
   */
  onConfirm: () => ConfirmResult | Promise<ConfirmResult>;
  title: string;
  /** Qué pasa si se confirma. Puede cambiar con el diálogo abierto y llevar campos. */
  children: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Acción destructiva: el botón de confirmar usa la variante de peligro. */
  isDanger?: boolean;
  /** Textos que no cambian de un diálogo a otro (cerrar, error de la acción). */
  labels?: Partial<DialogLabels>;
}

/** Vive solo mientras está abierto: al volver a abrir no quedan el error ni la espera de antes. */
const OpenConfirmDialog = ({
  onCancel,
  onConfirm,
  title,
  children,
  labels,
  confirmLabel,
  cancelLabel,
  isDanger = false,
}: Omit<ConfirmDialogProps, "open">) => {
  const text = { ...DEFAULT_DIALOG_LABELS, ...labels };
  const [isPending, setIsPending] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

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
      onCancel();
    }
  };

  const runAction = async () => {
    if (isPending) {
      return;
    }
    setIsPending(true);
    setActionError(null);
    let failure: ConfirmResult;
    try {
      failure = await onConfirm();
    } catch (error) {
      console.error(error);
      failure = text.actionError;
    }
    setIsPending(false);
    setActionError(failure || null);
  };

  return (
    <Modal
      open
      onClose={cancelIfIdle}
      onSubmit={() => void runAction()}
      title={title}
      closeLabel={text.close}
      footer={
        <>
          {/* El foco empieza en Cancelar: un Enter de más no confirma nada. */}
          <Button
            variant="secondary"
            onClick={cancelIfIdle}
            disabled={isPending}
            data-autofocus=""
          >
            {cancelLabel ?? text.cancel}
          </Button>
          <Button
            ref={confirmButtonRef}
            type="submit"
            variant={isDanger ? "danger" : "primary"}
            isLoading={isPending}
          >
            {confirmLabel ?? text.confirm}
          </Button>
        </>
      }
    >
      <Stack gap={3}>
        {/* Un <p> no admite listas ni otros bloques adentro. */}
        {typeof children === "string" ? (
          <p>{children}</p>
        ) : (
          <div>{children}</div>
        )}
        {actionError && (
          <Alert tone="danger" title={text.actionErrorTitle}>
            {actionError}
          </Alert>
        )}
      </Stack>
    </Modal>
  );
};

/**
 * Confirmación que controla la app con `open`, para cuando el contenido cambia mientras está
 * abierta (un campo adentro, datos que llegan). Para una pregunta fija alcanza con
 * `await confirm({ message })` de `useDialog`.
 */
export const ConfirmDialog = ({ open, ...rest }: ConfirmDialogProps) =>
  open ? <OpenConfirmDialog {...rest} /> : null;
