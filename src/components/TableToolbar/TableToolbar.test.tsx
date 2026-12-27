import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { TableToolbar } from "./TableToolbar";

// Caso real: buscador de comprobantes con filtros y contador; el buscador no tiene etiqueta
// visible, pero sí nombre accesible.
describe("TableToolbar", () => {
  it("expone un buscador con nombre accesible y avisa lo que se escribe", async () => {
    const handleSearchChange = vi.fn();
    render(
      <TableToolbar
        searchLabel="Buscar comprobante"
        searchValue=""
        onSearchChange={handleSearchChange}
      />,
    );
    await userEvent.type(
      screen.getByRole("searchbox", { name: "Buscar comprobante" }),
      "j",
    );
    expect(handleSearchChange).toHaveBeenCalledWith("j");
  });

  it("muestra filtros y contador cuando se pasan", () => {
    render(
      <TableToolbar
        searchLabel="Buscar"
        searchValue=""
        onSearchChange={() => undefined}
        filters={<button type="button">Listos</button>}
        summary="12 comprobantes"
      />,
    );
    expect(screen.getByRole("button", { name: "Listos" })).toBeInTheDocument();
    expect(screen.getByText("12 comprobantes")).toBeInTheDocument();
  });
});

// Caso real: el buscador de las listas lleva una lupa decorativa que no debe leerse.
describe("TableToolbar con ícono", () => {
  it("muestra el ícono oculto a lectores de pantalla", () => {
    render(
      <TableToolbar
        searchLabel="Buscar"
        searchValue=""
        onSearchChange={() => undefined}
        searchIcon={<svg data-testid="lupa" />}
      />,
    );
    expect(screen.getByTestId("lupa").parentElement).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });
});

// Caso real: el buscador de Historial busca por receptor, CUIT o número; el nombre accesible
// es corto ("Buscar comprobante") y el texto de ayuda dice qué se puede buscar.
describe("TableToolbar con placeholder", () => {
  it("usa searchPlaceholder y, sin él, la etiqueta", () => {
    const { rerender } = render(
      <TableToolbar
        searchLabel="Buscar comprobante"
        searchPlaceholder="Receptor, CUIT o número"
        searchValue=""
        onSearchChange={() => undefined}
      />,
    );
    expect(
      screen.getByRole("searchbox", { name: "Buscar comprobante" }),
    ).toHaveAttribute("placeholder", "Receptor, CUIT o número");
    rerender(
      <TableToolbar
        searchLabel="Buscar comprobante"
        searchValue=""
        onSearchChange={() => undefined}
      />,
    );
    expect(
      screen.getByRole("searchbox", { name: "Buscar comprobante" }),
    ).toHaveAttribute("placeholder", "Buscar comprobante");
  });
});

// Caso real: una tabla que solo se filtra con chips no tiene qué buscar.
describe("TableToolbar sin buscador", () => {
  it("sin onSearchChange muestra solo filtros y contador", () => {
    render(<TableToolbar filters={<button>Todos</button>} summary="3 filas" />);
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Todos" })).toBeInTheDocument();
    expect(screen.getByText("3 filas")).toBeInTheDocument();
  });
});

// Caso real (Cota): en una conexión lenta se escribía en el buscador antes de que cargara la página;
// el texto quedaba a la vista y la lista, sin filtrar.
describe("TableToolbar armada en el servidor", () => {
  const Page = ({ onSearch }: { onSearch: (value: string) => void }) => {
    const [search, setSearch] = useState("");
    return (
      <TableToolbar
        searchLabel="Buscar cliente"
        searchValue={search}
        onSearchChange={(value) => {
          setSearch(value);
          onSearch(value);
        }}
      />
    );
  };

  const hydrate = (typed: string) => {
    const onSearch = vi.fn();
    const container = document.createElement("div");
    document.body.append(container);
    container.innerHTML = renderToString(<Page onSearch={onSearch} />);
    container.querySelector("input")!.value = typed;
    render(<Page onSearch={onSearch} />, { container, hydrate: true });
    return { onSearch };
  };

  it("busca lo que se escribió antes de que cargara la página", () => {
    const { onSearch } = hydrate("ana");
    expect(onSearch).toHaveBeenCalledExactlyOnceWith("ana");
    expect(screen.getByRole("searchbox")).toHaveValue("ana");
  });

  it("si no se escribió nada, no avisa", () => {
    expect(hydrate("").onSearch).not.toHaveBeenCalled();
  });
});
