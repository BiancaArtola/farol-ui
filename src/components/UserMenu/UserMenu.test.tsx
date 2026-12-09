import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { UserMenu } from "./UserMenu";

// Caso real (Cota): la barra superior muestra avatar + nombre de quien inició sesión y un menú
// con "Cerrar sesión"; antes había que armar el botón a mano con estilos en línea.
describe("UserMenu", () => {
  const renderMenu = (onSelect = vi.fn()) =>
    render(
      <UserMenu
        name="Ana Gómez"
        items={[{ id: "salir", label: "Cerrar sesión", onSelect }]}
      />,
    );

  it("el botón se llama como la persona y abre un menú", () => {
    renderMenu();
    const trigger = screen.getByRole("button", { name: "Ana Gómez" });
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("muestra el nombre y las iniciales del avatar", () => {
    renderMenu();
    expect(screen.getByText("Ana Gómez")).toBeInTheDocument();
    expect(screen.getByText("AG")).toBeInTheDocument();
  });

  it("elegir una opción la ejecuta", async () => {
    const onSelect = vi.fn();
    renderMenu(onSelect);
    await userEvent.click(screen.getByRole("button", { name: "Ana Gómez" }));
    await userEvent.click(
      screen.getByRole("menuitem", { name: "Cerrar sesión" }),
    );
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("con hideName deja solo el avatar", () => {
    render(<UserMenu name="Ana Gómez" items={[]} hideName />);
    expect(screen.queryByText("Ana Gómez")).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Ana Gómez" }),
    ).toBeInTheDocument();
  });
});
