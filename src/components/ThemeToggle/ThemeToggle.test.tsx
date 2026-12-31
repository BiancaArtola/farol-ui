import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { ThemeProvider } from "../../theme/ThemeProvider";
import { ThemeToggle } from "./ThemeToggle";

// Caso real: Cota y el Facturador tenían cada uno su propio botón de tema.
describe("ThemeToggle", () => {
  beforeEach(() => window.localStorage.clear());

  it("alterna el tema y su nombre dice a cuál cambia", async () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Cambiar a modo oscuro" }),
    );
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    await userEvent.click(
      screen.getByRole("button", { name: "Cambiar a modo claro" }),
    );
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
  });

  it("con iconOnly={false} muestra el texto", () => {
    render(
      <ThemeProvider>
        <ThemeToggle iconOnly={false} toDarkLabel="Modo oscuro" />
      </ThemeProvider>,
    );
    expect(screen.getByText("Modo oscuro")).toBeInTheDocument();
  });
});
