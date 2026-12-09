import {
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type ReactNode,
} from "react";
import { cx } from "../../utils/classNames";
import { CloseButton } from "../CloseButton/CloseButton";
import { Field } from "../Field/Field";
import type { FieldOwnProps } from "../Field/fieldProps";
import {
  formatFileSize,
  validateFiles,
  type FileRejectReason,
  type RejectedFile,
} from "./fileValidation";
import styles from "./FileUpload.module.css";

export interface FileUploadProps extends FieldOwnProps {
  id?: string;
  /** Igual que `accept` de <input type="file">: ".pdf, image/*". */
  accept?: string;
  multiple?: boolean;
  maxSizeBytes?: number;
  disabled?: boolean;
  /**
   * Recibe la lista completa de archivos aceptados cada vez que cambia. Con
   * `keepFiles={false}` recibe solo los archivos que se acaban de elegir o soltar.
   */
  onChange?: (files: File[]) => void;
  /**
   * Por defecto el componente guarda y lista los archivos (un formulario de adjuntos). Con
   * `false` no guarda ni lista nada: cada vez que se elige o suelta algo avisa `onChange` con
   * esos archivos nuevos (una zona que procesa los archivos al recibirlos).
   */
  keepFiles?: boolean;
  /** Se llama con los archivos que no cumplieron el tipo o el tamaño. */
  onReject?: (rejected: RejectedFile<File>[]) => void;
  /**
   * Oculta el texto nativo del selector ("Sin archivos seleccionados" o el nombre elegido):
   * por defecto sí, porque los archivos ya se listan debajo y el texto aparece cortado. Pasar
   * `false` para dejar el del navegador.
   */
  hideFileName?: boolean;
  /** Texto o contenido de la zona de arrastre. */
  dropHint?: ReactNode;
  /** Texto accesible del botón que quita un archivo: recibe el nombre. */
  formatRemoveLabel?: (fileName: string) => string;
  /** Mensaje de error cuando se rechazan archivos. */
  formatRejection?: (rejected: RejectedFile<File>[]) => string;
}

const REJECT_TEXTS: Record<FileRejectReason, string> = {
  type: "tipo de archivo no permitido",
  size: "supera el tamaño máximo",
};

const defaultFormatRejection = (rejected: RejectedFile<File>[]): string =>
  rejected
    .map(({ file, reason }) => `${file.name}: ${REJECT_TEXTS[reason]}`)
    .join(". ");

/**
 * Selector de archivos con zona para arrastrar. El control real es un <input type="file">,
 * así que el teclado y los lectores de pantalla funcionan como siempre; arrastrar es un extra.
 */
export const FileUpload = ({
  accept,
  multiple = false,
  maxSizeBytes,
  disabled,
  onChange,
  keepFiles = true,
  onReject,
  dropHint = "o arrastrar los archivos hasta acá",
  hideFileName = true,
  formatRemoveLabel = (fileName) => `Quitar ${fileName}`,
  formatRejection = defaultFormatRejection,
  error,
  ...fieldProps
}: FileUploadProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [rejectionMessage, setRejectionMessage] = useState<string>();
  const [isDragging, setIsDragging] = useState(false);

  const addFiles = (incoming: File[]) => {
    const { accepted, rejected } = validateFiles(incoming, {
      accept,
      maxSizeBytes,
    });
    setRejectionMessage(
      rejected.length > 0 ? formatRejection(rejected) : undefined,
    );
    if (rejected.length > 0) {
      onReject?.(rejected);
    }
    if (accepted.length > 0) {
      if (!keepFiles) {
        onChange?.(multiple ? accepted : accepted.slice(0, 1));
        return;
      }
      const next = multiple ? [...files, ...accepted] : accepted.slice(0, 1);
      setFiles(next);
      onChange?.(next);
    }
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    addFiles(Array.from(event.target.files ?? []));
    // Permite volver a elegir el mismo archivo después de quitarlo.
    event.target.value = "";
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (!disabled) {
      addFiles(Array.from(event.dataTransfer.files));
    }
  };

  const removeFile = (index: number) => {
    const next = files.filter((_, fileIndex) => fileIndex !== index);
    setFiles(next);
    onChange?.(next);
  };

  return (
    <Field {...fieldProps} error={error ?? rejectionMessage}>
      {(accessibilityProps) => (
        <div className={styles.wrapper}>
          {/* Arrastrar es un extra del mouse: el teclado usa el <input> de adentro. */}
          <div
            className={cx(
              styles.dropzone,
              isDragging && styles.dragging,
              disabled && styles.disabled,
            )}
            onDragOver={(event) => {
              event.preventDefault();
              if (!disabled) {
                setIsDragging(true);
              }
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            <svg
              className={styles.icon}
              viewBox="0 0 24 24"
              width="24"
              height="24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 16V4m0 0L7 9m5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
            </svg>
            <input
              {...accessibilityProps}
              ref={inputRef}
              type="file"
              accept={accept}
              multiple={multiple}
              disabled={disabled}
              className={cx(styles.input, hideFileName && styles.buttonOnly)}
              onChange={handleInputChange}
            />
            <span className={styles.hint}>{dropHint}</span>
          </div>
          {files.length > 0 && (
            <ul className={styles.list}>
              {files.map((file, index) => (
                <li key={`${index}-${file.name}`} className={styles.item}>
                  <span className={styles.name}>{file.name}</span>
                  <span className={styles.size}>
                    {formatFileSize(file.size)}
                  </span>
                  <CloseButton
                    size="sm"
                    label={formatRemoveLabel(file.name)}
                    onClick={() => removeFile(index)}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </Field>
  );
};
