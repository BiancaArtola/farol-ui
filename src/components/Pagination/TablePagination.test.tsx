import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  TablePagination,
  type TablePaginationProps,
  type TablePaginationState,
} from "./TablePagination";

const renderFooter = (props: Partial<TablePaginationProps> = {}) => {
  const onChange = vi.fn();
  const view = render(
    <TablePagination
      page={3}
      pageSize={25}
      total={138}
      onChange={onChange}
      {...props}
    />,
  );
  return { ...view, onChange };
};

// Caso real: el detalle de comprobantes de un cliente, con 138 filas. Si al pasar de 25 a
// 100 filas por página se conservara la página 3, la tabla mostraría una página que no existe.
describe("TablePagination", () => {
  it("muestra qué filas se ven sobre el total", () => {
    renderFooter();
    expect(screen.getByText("51–75 de 138")).toBeInTheDocument();
  });

  it("cambiar las filas por página vuelve a la página 1, en una sola llamada", async () => {
    const user = userEvent.setup();
    const { onChange } = renderFooter();
    await user.selectOptions(screen.getByLabelText("Filas por página"), "100");
    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      page: 1,
      pageSize: 100,
    });
  });

  it("cambiar de página conserva el tamaño", async () => {
    const user = userEvent.setup();
    const { onChange } = renderFooter();
    await user.click(screen.getByRole("button", { name: "Página 4" }));
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ page: 4, pageSize: 25 });
  });

  it("no dibuja nada sin filas", () => {
    const { container } = renderFooter({ total: 0 });
    expect(container).toBeEmptyDOMElement();
  });

  it("con una sola página deja el selector y el rango, sin números", () => {
    renderFooter({ page: 1, total: 12 });
    expect(screen.getByText("1–12 de 12")).toBeInTheDocument();
    expect(screen.getByLabelText("Filas por página")).toBeInTheDocument();
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });

  it("corrige una página que no existe", () => {
    renderFooter({ page: 99 });
    expect(screen.getByText("126–138 de 138")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Página 6" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("agrega a las opciones un tamaño que no está en la lista, en orden", () => {
    renderFooter({ pageSize: 30, pageSizeOptions: [50, 10] });
    expect(
      screen.getAllByRole("option").map((option) => option.textContent),
    ).toEqual(["10", "30", "50"]);
    expect(screen.getByLabelText("Filas por página")).toHaveValue("30");
  });

  it("permite traducir los textos", () => {
    renderFooter({
      pageSizeLabel: "Rows per page",
      paginationLabel: "Pages",
      nextLabel: "Next",
      formatRange: (first, last, total) => `${first}–${last} of ${total}`,
    });
    expect(screen.getByLabelText("Rows per page")).toBeInTheDocument();
    expect(screen.getByText("51–75 of 138")).toBeInTheDocument();
    expect(
      screen.getByRole("navigation", { name: "Pages" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next" })).toBeInTheDocument();
  });

  it("funciona como componente controlado de punta a punta", async () => {
    const user = userEvent.setup();
    const Controlled = () => {
      const [state, setState] = useState<TablePaginationState>({
        page: 1,
        pageSize: 25,
      });
      return <TablePagination {...state} total={138} onChange={setState} />;
    };
    render(<Controlled />);
    await user.click(screen.getByRole("button", { name: "Siguiente" }));
    expect(screen.getByText("26–50 de 138")).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText("Filas por página"), "50");
    expect(screen.getByText("1–50 de 138")).toBeInTheDocument();
  });
});
