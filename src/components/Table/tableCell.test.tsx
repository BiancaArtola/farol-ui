import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Table, type TableColumn } from "./Table";
import { tableCellProps } from "./tableCell";

// Caso real: en el celular Cota reemplaza su tabla de siete columnas por una lista de tarjetas
// escrita aparte. Las tarjetas de `Table` toman el nombre de cada dato de su columna.
describe("tableCellProps", () => {
  it("usa la cabecera de texto como nombre", () => {
    expect(tableCellProps({ header: "Total" })["data-label"]).toBe("Total");
  });

  it("cardLabel lo cambia o lo saca, y una cabecera que no es texto no da nombre", () => {
    const label = (cardLabel?: string) =>
      tableCellProps({ header: "Total", cardLabel })["data-label"];
    expect(label("Importe")).toBe("Importe");
    expect(label("")).toBeUndefined();
    expect(
      tableCellProps({ header: <input type="checkbox" /> })["data-label"],
    ).toBeUndefined();
  });

  it("lleva la alineación y la clase de la columna", () => {
    const { className } = tableCellProps({
      header: "Total",
      numeric: true,
      className: "ancha",
    });
    expect(className).toMatch(/numeric.*ancha/);
  });
});

describe('Table con mobileLayout="cards"', () => {
  const columns: TableColumn<{ id: string }>[] = [
    { key: "id", header: "Número", sortable: true },
    { key: "estado", header: "Estado", render: () => "Listo" },
  ];

  it("sigue siendo una tabla y distingue las cabeceras que se usan", () => {
    render(
      <Table
        caption="Comprobantes"
        mobileLayout="cards"
        columns={columns}
        rows={[{ id: "1" }]}
        getRowKey={(row) => row.id}
        onSortChange={() => {}}
      />,
    );
    expect(screen.getByRole("table").className).toMatch(/cards/);
    expect(screen.getByRole("cell", { name: "Listo" })).toHaveAttribute(
      "data-label",
      "Estado",
    );
    expect(
      screen.getByRole("columnheader", { name: "Número" }),
    ).toHaveAttribute("data-interactive");
    expect(
      screen.getByRole("columnheader", { name: "Estado" }),
    ).not.toHaveAttribute("data-interactive");
  });
});
