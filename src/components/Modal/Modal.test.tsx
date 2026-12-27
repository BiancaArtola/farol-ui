import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { flushSync } from "react-dom";
import { describe, expect, it, vi } from "vitest";
import { Modal, type ModalProps } from "./Modal";

const renderModal = (props: Partial<ModalProps> = {}) => {
  const onClose = vi.fn();
  render(
    <Modal open onClose={onClose} title="Eliminar emisor" {...props}>
      <button>Confirmar</button>
      <input aria-label="Motivo" />
    </Modal>,
  );
  return { onClose };
};

const Harness = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Abrir</button>
      <Modal open={open} onClose={() => setOpen(false)} title="Detalle">
        <button>Dentro</button>
      </Modal>
    </>
  );
};

// Caso real: confirmar una baja o editar un emisor en un panel lateral. El diálogo tiene
// que anunciarse bien, cerrarse con Escape, no dejar escapar el foco y devolverlo al final.
describe("Modal", () => {
  it("cerrado no renderiza nada", () => {
    renderModal({ open: false });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("abierto es un diálogo modal con el título como nombre accesible", () => {
    renderModal();
    const dialog = screen.getByRole("dialog", { name: "Eliminar emisor" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
  });

  it("se renderiza fuera del contenedor, en el body", () => {
    renderModal();
    expect(screen.getByRole("dialog").closest("body")).toBe(document.body);
  });

  it("cierra con Escape", async () => {
    const { onClose } = renderModal();
    await userEvent.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("cierra con el botón de cerrar y usa el texto accesible indicado", async () => {
    const { onClose } = renderModal({ closeLabel: "Cerrar" });
    await userEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("cierra al hacer clic en el fondo, pero no al hacer clic adentro", () => {
    const { onClose } = renderModal();
    fireEvent.mouseDown(screen.getByRole("dialog"));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.mouseDown(
      screen.getByRole("dialog").parentElement as HTMLElement,
    );
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("mueve el foco al primer elemento enfocable al abrir", () => {
    renderModal();
    expect(screen.getByRole("button", { name: "Cerrar" })).toHaveFocus();
  });

  it("da prioridad al elemento marcado con data-autofocus", () => {
    render(
      <Modal open onClose={vi.fn()} title="Buscar">
        <input aria-label="Buscador" data-autofocus />
      </Modal>,
    );
    expect(screen.getByRole("textbox", { name: "Buscador" })).toHaveFocus();
  });

  it("Tab no escapa del diálogo: desde el último vuelve al primero", async () => {
    renderModal();
    screen.getByLabelText("Motivo").focus();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Cerrar" })).toHaveFocus();
  });

  it("Shift+Tab desde el primero salta al último", async () => {
    renderModal();
    await userEvent.tab({ shift: true });
    expect(screen.getByLabelText("Motivo")).toHaveFocus();
  });

  it("bloquea el scroll del fondo mientras está abierto y lo restaura", async () => {
    render(<Harness />);
    await userEvent.click(screen.getByText("Abrir"));
    expect(document.body.style.overflow).toBe("hidden");
    await userEvent.keyboard("{Escape}");
    expect(document.body.style.overflow).toBe("");
  });

  it("devuelve el foco a quien lo abrió al cerrar", async () => {
    render(<Harness />);
    const trigger = screen.getByText("Abrir");
    await userEvent.click(trigger);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("muestra el pie con las acciones", () => {
    renderModal({ footer: <button>Cancelar</button> });
    expect(
      screen.getByRole("button", { name: "Cancelar" }),
    ).toBeInTheDocument();
  });

  it("como panel lateral usa la clase de su ubicación", () => {
    renderModal({ placement: "right" });
    expect(screen.getByRole("dialog")).toHaveClass("dialog-right");
  });
});

const PanelConConfirmacion = ({
  onClosePanel,
}: {
  onClosePanel: () => void;
}) => {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  return (
    <Modal
      open
      onClose={onClosePanel}
      title="Detalle del cobro"
      placement="right"
    >
      <button onClick={() => setIsConfirmOpen(true)}>Quitar</button>
      <Modal
        open={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        title="Confirmar"
      >
        <button>Sí, quitar</button>
        <button>Cancelar</button>
      </Modal>
    </Modal>
  );
};

// Caso real (facturador-rcel): una confirmación abierta sobre un panel lateral. Escape cerraba
// los dos, porque el panel recibía el evento primero; la app tenía que comparar a mano cuál
// diálogo estaba arriba de todo.
describe("Modal apilado", () => {
  it("Escape cierra solo el de arriba; el siguiente Escape cierra el de abajo", async () => {
    const onClosePanel = vi.fn();
    render(<PanelConConfirmacion onClosePanel={onClosePanel} />);
    await userEvent.click(screen.getByText("Quitar"));
    expect(
      screen.getByRole("dialog", { name: "Confirmar" }),
    ).toBeInTheDocument();

    await userEvent.keyboard("{Escape}");
    expect(
      screen.queryByRole("dialog", { name: "Confirmar" }),
    ).not.toBeInTheDocument();
    expect(onClosePanel).not.toHaveBeenCalled();

    await userEvent.keyboard("{Escape}");
    expect(onClosePanel).toHaveBeenCalledTimes(1);
  });

  it("Tab y Shift+Tab quedan dentro del de arriba", async () => {
    render(<PanelConConfirmacion onClosePanel={vi.fn()} />);
    await userEvent.click(screen.getByText("Quitar"));
    const confirmacion = screen.getByRole("dialog", { name: "Confirmar" });
    expect(confirmacion.contains(document.activeElement)).toBe(true);
    // Más vueltas que enfocables tiene (cerrar, sí, cancelar): tiene que dar la vuelta adentro.
    for (let i = 0; i < 5; i++) {
      await userEvent.tab();
      expect(confirmacion.contains(document.activeElement)).toBe(true);
    }
    for (let i = 0; i < 5; i++) {
      await userEvent.tab({ shift: true });
      expect(confirmacion.contains(document.activeElement)).toBe(true);
    }
  });
});

// Caso real: un Modal escrito dentro de otro y abiertos a la vez (por ejemplo un panel que se
// abre ya mostrando una captura). React monta primero el de adentro; igual tiene que quedar arriba
// y quedarse con el foco, esté escrito en el cuerpo o en el pie.
const AbiertosALaVez = ({
  onClosePanel,
  slot = "body",
}: {
  onClosePanel: () => void;
  slot?: "body" | "footer";
}) => {
  const [isInnerOpen, setIsInnerOpen] = useState(true);
  const captura = (
    <Modal
      open={isInnerOpen}
      onClose={() => setIsInnerOpen(false)}
      title="Captura"
    >
      <p>imagen</p>
    </Modal>
  );
  return (
    <Modal
      open
      onClose={onClosePanel}
      title="Panel"
      placement="right"
      footer={slot === "footer" ? captura : undefined}
    >
      <button>Descargar</button>
      {slot === "body" && captura}
    </Modal>
  );
};

describe("Modal anidado abierto en el mismo render", () => {
  it.each(["body", "footer"] as const)(
    "escrito en %s, Escape cierra primero el de adentro",
    async (slot) => {
      const onClosePanel = vi.fn();
      render(<AbiertosALaVez onClosePanel={onClosePanel} slot={slot} />);
      await userEvent.keyboard("{Escape}");
      expect(
        screen.queryByRole("dialog", { name: "Captura" }),
      ).not.toBeInTheDocument();
      expect(onClosePanel).not.toHaveBeenCalled();
      await userEvent.keyboard("{Escape}");
      expect(onClosePanel).toHaveBeenCalledTimes(1);
    },
  );

  // El padre queda después en el DOM: sin una capa mayor, el hijo se pintaría tapado.
  it.each(["body", "footer"] as const)(
    "escrito en %s, el de adentro se pinta encima",
    (slot) => {
      render(<AbiertosALaVez onClosePanel={vi.fn()} slot={slot} />);
      const layerOf = (name: string) =>
        screen.getByRole("dialog", { name }).parentElement?.style.zIndex;
      expect(layerOf("Panel")).toBe("calc(var(--farol-z-modal) + 0)");
      expect(layerOf("Captura")).toBe("calc(var(--farol-z-modal) + 1)");
    },
  );

  // Con una tecla real, React aplica el cierre del de adentro antes de que corra el listener del
  // padre, que ya se ve arriba. jsdom no intercala nada entre listeners: flushSync lo reproduce.
  it("un mismo Escape no cierra también al padre", async () => {
    const onClosePanel = vi.fn();
    const Anidados = () => {
      const [isInnerOpen, setIsInnerOpen] = useState(true);
      return (
        <Modal open onClose={onClosePanel} title="Panel">
          <Modal
            open={isInnerOpen}
            onClose={() => flushSync(() => setIsInnerOpen(false))}
            title="Captura"
          >
            <p>imagen</p>
          </Modal>
        </Modal>
      );
    };
    render(<Anidados />);
    await userEvent.keyboard("{Escape}");
    expect(
      screen.queryByRole("dialog", { name: "Captura" }),
    ).not.toBeInTheDocument();
    expect(onClosePanel).not.toHaveBeenCalled();
  });

  it("el foco inicial queda en el de adentro", () => {
    render(<AbiertosALaVez onClosePanel={vi.fn()} />);
    const captura = screen.getByRole("dialog", { name: "Captura" });
    expect(captura.contains(document.activeElement)).toBe(true);
  });

  it("al cerrar el de adentro, el foco pasa al de abajo", async () => {
    render(<AbiertosALaVez onClosePanel={vi.fn()} />);
    await userEvent.keyboard("{Escape}");
    const panel = screen.getByRole("dialog", { name: "Panel" });
    expect(panel.contains(document.activeElement)).toBe(true);
  });
});

// Caso real: en un panel de alta conviene empezar a escribir sin tabular desde "Cerrar".
describe("Modal: ancho y foco inicial", () => {
  it('con initialFocus="first-field" enfoca el primer campo', () => {
    render(
      <Modal open onClose={() => {}} title="Alta" initialFocus="first-field">
        <button>Ayuda</button>
        <input aria-label="Nombre" />
      </Modal>,
    );
    expect(screen.getByLabelText("Nombre")).toHaveFocus();
  });

  it("size cambia la clase del diálogo", () => {
    render(
      <Modal open onClose={() => {}} title="Ancho" size="lg">
        <p>x</p>
      </Modal>,
    );
    expect(screen.getByRole("dialog")).toHaveClass("size-lg");
  });
});

// Caso real (Cota): maquetas estáticas y SSR del estado "abierto" no tienen dónde montar el portal.
describe("Modal inline", () => {
  it("se dibuja en su lugar y no en document.body", () => {
    const { container } = render(
      <Modal open inline onClose={vi.fn()} title="Eliminar emisor">
        Contenido
      </Modal>,
    );
    expect(container.querySelector('[role="dialog"]')).not.toBeNull();
  });

  it("no mueve el foco, no bloquea el scroll y no responde a Escape", () => {
    const onClose = vi.fn();
    render(
      <Modal open inline onClose={onClose} title="Eliminar emisor">
        Contenido
      </Modal>,
    );
    expect(screen.getByRole("dialog")).not.toContainElement(
      document.activeElement as HTMLElement,
    );
    expect(document.body.style.overflow).not.toBe("hidden");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).not.toHaveBeenCalled();
  });
});

// Caso real: un botón abre a la vez un panel y su captura. Al cerrar todo, quien navega con
// teclado tiene que volver a ese botón, no quedar con el foco perdido.
describe("Modal anidado abierto desde un botón", () => {
  const AbrirAmbos = () => {
    const [isPanelOpen, setIsPanelOpen] = useState(false);
    return (
      <>
        <button onClick={() => setIsPanelOpen(true)}>Ver captura</button>
        {isPanelOpen && (
          <AbiertosALaVez onClosePanel={() => setIsPanelOpen(false)} />
        )}
      </>
    );
  };

  const PanelControlado = () => {
    const [isOpen, setIsOpen] = useState(false);
    return (
      <>
        <button onClick={() => setIsOpen(true)}>Ver captura</button>
        <Modal open={isOpen} onClose={() => setIsOpen(false)} title="Panel">
          <Modal open onClose={vi.fn()} title="Captura">
            <button onClick={() => setIsOpen(false)}>Cerrar todo</button>
          </Modal>
        </Modal>
      </>
    );
  };

  it("cerrando de a uno, el foco vuelve al botón", async () => {
    render(<AbrirAmbos />);
    const trigger = screen.getByText("Ver captura");
    await userEvent.click(trigger);
    await userEvent.keyboard("{Escape}");
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("cerrando los dos juntos, el foco vuelve al botón", async () => {
    render(<PanelControlado />);
    const trigger = screen.getByText("Ver captura");
    await userEvent.click(trigger);
    await userEvent.click(screen.getByText("Cerrar todo"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});

// Caso real: los paneles de alta y edición envolvían el contenido en un <form> propio, y el pie
// con los botones quedaba afuera.
describe("Modal con onSubmit", () => {
  const renderForm = () => {
    const handleSubmit = vi.fn();
    const handlePageSubmit = vi.fn();
    render(
      <form onSubmit={handlePageSubmit}>
        <Modal
          open
          title="Nuevo receptor"
          onClose={() => undefined}
          onSubmit={handleSubmit}
          footer={<button type="submit">Agregar</button>}
        >
          <input aria-label="Nombre" />
        </Modal>
      </form>,
    );
    return { handleSubmit, handlePageSubmit };
  };

  it("envía con Enter y con el botón del pie", async () => {
    const { handleSubmit } = renderForm();
    await userEvent.type(screen.getByLabelText("Nombre"), "Ana{Enter}");
    await userEvent.click(screen.getByRole("button", { name: "Agregar" }));
    expect(handleSubmit).toHaveBeenCalledTimes(2);
  });

  it("no envía el formulario de la página que lo abrió", async () => {
    const { handlePageSubmit } = renderForm();
    await userEvent.click(screen.getByRole("button", { name: "Agregar" }));
    expect(handlePageSubmit).not.toHaveBeenCalled();
  });

  it("cerrar no envía", async () => {
    const { handleSubmit } = renderForm();
    await userEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    expect(handleSubmit).not.toHaveBeenCalled();
  });
});

// Caso real: Safari no le da el foco a un botón al hacerle clic. Al cerrar, el foco se perdía y
// quien sigue con el teclado volvía al principio de la página. `fireEvent.click` tampoco lo da.
describe("Modal abierto desde un botón sin foco (Safari)", () => {
  it("al cerrar, el foco va al botón que lo abrió", () => {
    render(<Harness />);
    const opener = screen.getByRole("button", { name: "Abrir" });
    fireEvent.click(opener);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(opener).toHaveFocus();
  });

  it("si ese botón ya no está, no falla", () => {
    const { rerender } = render(
      <>
        <button>Abrir</button>
        <Modal open={false} onClose={vi.fn()} title="Detalle">
          Texto
        </Modal>
      </>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Abrir" }));
    rerender(
      <Modal open onClose={vi.fn()} title="Detalle">
        Texto
      </Modal>,
    );
    expect(() => rerender(<p>Listo</p>)).not.toThrow();
  });
});
