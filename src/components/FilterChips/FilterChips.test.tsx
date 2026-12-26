import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FilterChips, type FilterChipsProps } from "./FilterChips";

const periodo = {
  id: "periodo",
  label: "Período: marzo 2026",
  removeLabel: "Quitar período",
};
const tipo = { id: "tipo", label: "Tipo: Factura C" };

const renderChips = (props: Partial<FilterChipsProps> = {}) => {
  const onRemove = vi.fn();
  const onClearAll = vi.fn();
  const view = render(
    <FilterChips
      items={[periodo, tipo]}
      onRemove={onRemove}
      onClearAll={onClearAll}
      {...props}
    />,
  );
  return { ...view, onRemove, onClearAll };
};

// Caso real: comprobantes filtrados por período y por tipo. Hay que poder sacar uno sin
// perder el otro, y con lector de pantalla cada "×" tiene que decir qué filtro saca.
describe("FilterChips", () => {
  it("lista los filtros aplicados", () => {
    renderChips();
    const list = screen.getByRole("list", { name: "Filtros aplicados" });
    expect(list).toHaveTextContent("Período: marzo 2026");
    expect(list).toHaveTextContent("Tipo: Factura C");
  });

  it("quita solo el filtro de ese chip", async () => {
    const user = userEvent.setup();
    const { onRemove, onClearAll } = renderChips();
    await user.click(screen.getByRole("button", { name: "Quitar período" }));
    expect(onRemove).toHaveBeenCalledExactlyOnceWith("periodo");
    expect(onClearAll).not.toHaveBeenCalled();
  });

  it("sin removeLabel arma el nombre del botón con el texto del chip", () => {
    renderChips();
    expect(
      screen.getByRole("button", { name: "Quitar Tipo: Factura C" }),
    ).toBeInTheDocument();
  });

  it("con dos o más ofrece limpiar todo", async () => {
    const user = userEvent.setup();
    const { onClearAll } = renderChips();
    await user.click(screen.getByRole("button", { name: "Limpiar todo" }));
    expect(onClearAll).toHaveBeenCalledOnce();
  });

  it("con uno solo no ofrece limpiar todo", () => {
    renderChips({ items: [tipo] });
    expect(
      screen.queryByRole("button", { name: "Limpiar todo" }),
    ).not.toBeInTheDocument();
  });

  // Caso real: una lista con un solo filtro posible tenía que pasar una función vacía.
  it("sin onClearAll no ofrece limpiar todo", () => {
    render(
      <FilterChips
        items={[
          { id: "a", label: "A" },
          { id: "b", label: "B" },
        ]}
        onRemove={() => undefined}
      />,
    );
    expect(
      screen.queryByRole("button", { name: "Limpiar todo" }),
    ).not.toBeInTheDocument();
  });

  it("sin filtros no dibuja nada", () => {
    const { container } = renderChips({ items: [] });
    expect(container).toBeEmptyDOMElement();
  });

  it("permite traducir los textos", () => {
    renderChips({ label: "Active filters", clearAllLabel: "Clear all" });
    expect(
      screen.getByRole("list", { name: "Active filters" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Clear all" }),
    ).toBeInTheDocument();
  });
});
