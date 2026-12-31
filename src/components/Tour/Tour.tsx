import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cx } from "../../utils/classNames";
import { findOpener, watchPressedControl } from "../../utils/pressedControl";
import { Button } from "../Button/Button";
import { useFloatingPanel } from "../Popover/useFloatingPanel";
import type { PopoverPlacement } from "../Popover/usePopover";
import styles from "./Tour.module.css";

const TARGET_ATTRIBUTE = "data-farol-tour-target";
/** Lugar para el recuadro que marca el elemento. */
const TARGET_GAP = 10;

export interface TourStep {
  id: string;
  /** Selector CSS del elemento que se explica. Si hay varios, se usa el primero que se ve. */
  target: string;
  title: string;
  content: ReactNode;
  placement?: PopoverPlacement;
}

export interface TourResult {
  /** `true` si se llegó al final; `false` si se salteó o se cerró con Escape. */
  completed: boolean;
  /** El paso que se estaba viendo al cerrar. */
  stepId: string;
}

export interface TourProps {
  open: boolean;
  /** De a uno, en orden. Los que apuntan a algo que no está en la pantalla no se muestran. */
  steps: readonly TourStep[];
  onClose: (result: TourResult) => void;
  previousLabel?: string;
  nextLabel?: string;
  /** El botón del último paso. */
  doneLabel?: string;
  skipLabel?: string;
  formatProgress?: (current: number, total: number) => string;
  className?: string;
}

const isShown = (element: HTMLElement) =>
  typeof element.checkVisibility !== "function" || element.checkVisibility();

const findTarget = (selector: string): HTMLElement | null =>
  Array.from(document.querySelectorAll<HTMLElement>(selector)).find(isShown) ??
  null;

const isInView = (element: HTMLElement) => {
  const { top, bottom } = element.getBoundingClientRect();
  return top >= 0 && bottom <= window.innerHeight;
};

interface StepPanelProps extends Omit<TourProps, "open" | "steps" | "onClose"> {
  step: TourStep;
  position: number;
  total: number;
  onSkip: () => void;
  onPrevious: () => void;
  onNext: () => void;
}

/** Un paso. Se monta de nuevo en cada uno: así se ubica, toma el foco y se lee desde el principio. */
const StepPanel = ({
  step,
  position,
  total,
  onSkip,
  onPrevious,
  onNext,
  previousLabel = "Anterior",
  nextLabel = "Siguiente",
  doneLabel = "Listo",
  skipLabel = "Saltear",
  formatProgress = (current, count) => `${current} de ${count}`,
  className,
}: StepPanelProps) => {
  const titleId = useId();
  const contentId = useId();
  const targetRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const isLast = position === total;

  // Antes que useFloatingPanel, que necesita el elemento ya encontrado y a la vista.
  useLayoutEffect(() => {
    const target = findTarget(step.target);
    targetRef.current = target;
    if (!target) {
      return;
    }
    if (!isInView(target)) {
      target.scrollIntoView?.({ block: "center" });
    }
    target.setAttribute(TARGET_ATTRIBUTE, "");
    return () => target.removeAttribute(TARGET_ATTRIBUTE);
  }, [step.target]);

  useFloatingPanel(
    true,
    targetRef,
    panelRef,
    step.placement ?? "bottom-start",
    { gap: TARGET_GAP },
  );

  useEffect(() => {
    panelRef.current?.focus({ preventScroll: true });
  }, []);

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      // Solo con el foco en la guía: si no, cerraría esto y no el diálogo o el menú que se abrió
      // al probar lo que se explica.
      event.stopPropagation();
      onSkip();
    }
  };

  return (
    // El teclado solo suma Escape: todo lo demás se hace con los botones de adentro.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      ref={panelRef}
      role="dialog"
      aria-labelledby={titleId}
      aria-describedby={contentId}
      tabIndex={-1}
      className={cx(styles.panel, className)}
      onKeyDown={handleKeyDown}
    >
      {total > 1 && (
        <p className={styles.progress}>{formatProgress(position, total)}</p>
      )}
      <p id={titleId} className={styles.title}>
        {step.title}
      </p>
      <div id={contentId} className={styles.content}>
        {step.content}
      </div>
      <div className={styles.actions}>
        {!isLast && (
          <Button
            variant="ghost"
            size="sm"
            className={styles.skip}
            onClick={onSkip}
          >
            {skipLabel}
          </Button>
        )}
        {position > 1 && (
          <Button variant="secondary" size="sm" onClick={onPrevious}>
            {previousLabel}
          </Button>
        )}
        <Button size="sm" onClick={onNext}>
          {isLast ? doneLabel : nextLabel}
        </Button>
      </div>
    </div>
  );
};

/**
 * Guía de primer uso: explica de a uno los elementos de una pantalla, marcándolos. No bloquea la
 * página, así que lo que se explica se puede probar. Cuándo mostrarla, y recordar que ya se vio,
 * lo decide la app. Para explicar un solo control en cualquier momento, `HelpTip`.
 */
export const Tour = ({ open, steps, onClose, ...panelProps }: TourProps) => {
  // Los pasos que se pueden mostrar, fijos mientras está abierta: el total no cambia por el camino.
  const [stepIds, setStepIds] = useState<readonly string[]>([]);
  const [index, setIndex] = useState(0);
  const openerRef = useRef<HTMLElement | null>(null);
  const stepsRef = useRef(steps);
  useLayoutEffect(() => {
    stepsRef.current = steps;
  });

  useEffect(watchPressedControl, []);

  // Recién en un efecto: lo que se explica se dibuja junto con la guía, o viene del servidor.
  useEffect(() => {
    if (!open) {
      return;
    }
    openerRef.current = findOpener();
    setIndex(0);
    setStepIds(
      stepsRef.current
        .filter(({ target }) => findTarget(target))
        .map(({ id }) => id),
    );
    return () => {
      setStepIds([]);
      // Solo si el foco se perdió con la guía: no se le saca a donde la persona ya siguió.
      if (document.activeElement === document.body) {
        openerRef.current?.focus();
      }
    };
  }, [open]);

  const step = steps.find(({ id }) => id === stepIds[index]);
  if (!open || !step) {
    return null;
  }

  /** El paso más cercano para ese lado; saltea lo que haya desaparecido desde que se abrió. */
  const findPosition = (direction: 1 | -1): number | null => {
    for (let i = index + direction; stepIds[i]; i += direction) {
      const candidate = steps.find(({ id }) => id === stepIds[i]);
      if (candidate && findTarget(candidate.target)) {
        return i;
      }
    }
    return null;
  };

  const close = (completed: boolean) => onClose({ completed, stepId: step.id });

  return (
    <StepPanel
      key={step.id}
      {...panelProps}
      step={step}
      position={index + 1}
      total={stepIds.length}
      onSkip={() => close(false)}
      onPrevious={() => setIndex(findPosition(-1) ?? index)}
      onNext={() => {
        const next = findPosition(1);
        if (next === null) {
          close(true);
        } else {
          setIndex(next);
        }
      }}
    />
  );
};
