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

export const DEFAULT_DIALOG_LABELS: DialogLabels = {
  cancel: "Cancelar",
  confirmTitle: "Confirmar",
  confirm: "Confirmar",
  promptTitle: "Ingresar un dato",
  accept: "Aceptar",
  close: "Cerrar",
  actionErrorTitle: "No se pudo completar",
  actionError: "Ocurrió un error inesperado. Probar de nuevo.",
};
