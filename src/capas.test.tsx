import { useState, type ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Combobox,
  CommandPalette,
  ConfirmDialog,
  DropdownMenu,
  HelpTip,
  Input,
  Modal,
  MultiCombobox,
  Popover,
  Table,
  Tooltip,
  Tour,
  UserMenu,
} from "./index";

const nada = () => undefined;
const ABRIR = "Abrir";

/** Un diálogo controlado, con el botón que lo abre. */
const ConBoton = ({
  children,
}: {
  children: (open: boolean, cerrar: () => void) => ReactNode;
}) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>{ABRIR}</button>
      {children(open, () => setOpen(false))}
    </>
  );
};

interface Capa {
  nombre: string;
  elemento: ReactNode;
  /** Botón o campo que la abre, y al que vuelve el foco. */
  disparador: () => HTMLElement;
  /** Lo que se ve solo con la capa abierta. */
  contenido: () => HTMLElement | null;
}

const boton = (name: string) => () => screen.getByRole("button", { name });
const texto = (contenido: string) => () => {
  const elemento = screen.queryByText(contenido);
  return elemento?.closest("[hidden]") ? null : elemento;
};
const ITEMS = [{ id: "uno", label: "Contenido", onSelect: nada }];

// Una capa nueva se suma acá: con eso queda cubierta por todas las comprobaciones de abajo.
const CAPAS: Capa[] = [
  {
    nombre: "Popover",
    elemento: (
      <Popover trigger={<button>{ABRIR}</button>} label="Filtros">
        Contenido
      </Popover>
    ),
    disparador: boton(ABRIR),
    contenido: texto("Contenido"),
  },
  {
    nombre: "DropdownMenu",
    elemento: (
      <DropdownMenu
        trigger={<button>{ABRIR}</button>}
        label="Acciones"
        items={ITEMS}
      />
    ),
    disparador: boton(ABRIR),
    contenido: texto("Contenido"),
  },
  {
    nombre: "UserMenu",
    elemento: <UserMenu name="Ana Gómez" items={ITEMS} />,
    disparador: boton("Ana Gómez"),
    contenido: texto("Contenido"),
  },
  {
    nombre: "Tooltip",
    elemento: (
      <Tooltip content="Contenido">
        <button>{ABRIR}</button>
      </Tooltip>
    ),
    disparador: boton(ABRIR),
    contenido: texto("Contenido"),
  },
  {
    nombre: "HelpTip",
    elemento: <HelpTip label={ABRIR}>Contenido</HelpTip>,
    disparador: boton(ABRIR),
    contenido: texto("Contenido"),
  },
  {
    nombre: "Ayuda de un campo",
    elemento: <Input label="CUIT" help="Contenido" helpLabel={ABRIR} />,
    disparador: boton(ABRIR),
    contenido: texto("Contenido"),
  },
  {
    nombre: "Combobox",
    elemento: (
      <Combobox
        label={ABRIR}
        options={[{ value: "uno", label: "Contenido" }]}
        value={null}
        onChange={nada}
      />
    ),
    disparador: () => screen.getByRole("combobox", { name: ABRIR }),
    contenido: texto("Contenido"),
  },
  {
    nombre: "MultiCombobox",
    elemento: (
      <MultiCombobox
        label={ABRIR}
        options={[{ value: "uno", label: "Contenido" }]}
        values={[]}
        onChange={nada}
      />
    ),
    disparador: () => screen.getByRole("combobox", { name: ABRIR }),
    contenido: texto("Contenido"),
  },
  {
    nombre: "Filtro de una columna de Table",
    elemento: (
      <Table
        caption="Clientes"
        columns={[
          {
            key: "cliente",
            header: "Cliente",
            filterable: true,
            filterLabel: ABRIR,
          },
        ]}
        rows={[{ cliente: "Ana" }]}
        getRowKey={(row) => row.cliente}
        filterMode="icon"
        filters={{}}
        onFilterChange={nada}
      />
    ),
    disparador: boton(ABRIR),
    contenido: () => screen.queryByRole("dialog", { name: ABRIR }),
  },
  {
    nombre: "Modal",
    elemento: (
      <ConBoton>
        {(open, cerrar) => (
          <Modal open={open} onClose={cerrar} title="De arriba">
            Contenido
          </Modal>
        )}
      </ConBoton>
    ),
    disparador: boton(ABRIR),
    contenido: texto("Contenido"),
  },
  {
    nombre: "ConfirmDialog",
    elemento: (
      <ConBoton>
        {(open, cerrar) => (
          <ConfirmDialog
            open={open}
            onCancel={cerrar}
            onConfirm={nada}
            title="De arriba"
          >
            Contenido
          </ConfirmDialog>
        )}
      </ConBoton>
    ),
    disparador: boton(ABRIR),
    contenido: texto("Contenido"),
  },
  {
    nombre: "Tour",
    elemento: (
      <ConBoton>
        {(open, cerrar) => (
          <Tour
            open={open}
            onClose={cerrar}
            steps={[
              {
                id: "uno",
                target: "button",
                title: "Paso",
                content: "Contenido",
              },
            ]}
          />
        )}
      </ConBoton>
    ),
    disparador: boton(ABRIR),
    contenido: texto("Contenido"),
  },
  {
    nombre: "CommandPalette",
    elemento: (
      <ConBoton>
        {(open, cerrar) => (
          <CommandPalette open={open} onClose={cerrar} commands={ITEMS} />
        )}
      </ConBoton>
    ),
    disparador: boton(ABRIR),
    contenido: texto("Contenido"),
  },
];

const abrirDentroDeModal = async ({
  elemento,
  disparador,
  contenido,
}: Capa) => {
  const user = userEvent.setup();
  const onClose = vi.fn();
  render(
    <Modal open onClose={onClose} title="De abajo">
      {elemento}
    </Modal>,
  );
  await user.click(disparador());
  expect(contenido()).toBeInTheDocument();
  return { user, onClose };
};

// Caso real, cuatro veces: Escape cerraba el menú y también el Modal que lo contenía (0.2), dos
// Modal apilados a la vez (0.13) o el de abajo en vez del de arriba (0.14), y el foco quedaba
// perdido al cerrar (0.16). Cada arreglo cubrió su par; acá cada capa se prueba dentro de un Modal.
describe.each(CAPAS)("$nombre dentro de un Modal", (capa) => {
  it("Escape cierra solo la capa de arriba y el foco vuelve a quien la abrió", async () => {
    const { user, onClose } = await abrirDentroDeModal(capa);
    await user.keyboard("{Escape}");
    expect(capa.contenido()).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    expect(capa.disparador()).toHaveFocus();
  });

  it("un segundo Escape cierra el Modal", async () => {
    const { user, onClose } = await abrirDentroDeModal(capa);
    await user.keyboard("{Escape}{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
