import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TextLink, textLinkClassName } from "./TextLink";

// Caso real: el nombre del cliente en las tablas de Cota lleva a su ficha.
describe("TextLink", () => {
  it("es un enlace con los atributos nativos", () => {
    render(
      <TextLink href="/clientes/1" target="_blank" className="propia">
        Juan Pérez
      </TextLink>,
    );
    const link = screen.getByRole("link", { name: "Juan Pérez" });
    expect(link).toHaveAttribute("href", "/clientes/1");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveClass("propia");
  });

  it("textLinkClassName da las mismas clases para el Link de un router", () => {
    render(
      <TextLink href="/clientes/1" underline="hover">
        Juan Pérez
      </TextLink>,
    );
    expect(screen.getByRole("link").className).toBe(
      textLinkClassName({ underline: "hover" }),
    );
    expect(textLinkClassName()).not.toBe(
      textLinkClassName({ underline: "hover" }),
    );
  });
});
