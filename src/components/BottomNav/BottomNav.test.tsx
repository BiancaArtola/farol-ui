import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { LinkComponentProps } from "../../utils/linkComponent";
import { Breadcrumbs } from "../Breadcrumbs/Breadcrumbs";
import { Navbar } from "../Navbar/Navbar";
import { Sidebar } from "../Sidebar/Sidebar";
import { BottomNav } from "./BottomNav";

const links = [
  { id: "clientes", label: "Clientes", href: "/", isCurrent: true },
  { id: "escalas", label: "Escalas", href: "/escalas" },
];
const items = links.map((link) => ({ ...link, icon: <svg /> }));

// Caso real: Cota tiene en el celular una barra propia con sus secciones fija abajo.
describe("BottomNav", () => {
  it("es una navegación con nombre y marca la página actual", () => {
    render(<BottomNav items={items} />);
    expect(
      screen.getByRole("navigation", { name: "Secciones" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Clientes" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    const other = screen.getByRole("link", { name: "Escalas" });
    expect(other).toHaveAttribute("href", "/escalas");
    expect(other).not.toHaveAttribute("aria-current");
  });
});

// Caso real: con `<a>`, cada sección de una app de Next recarga la página entera.
describe("linkComponent", () => {
  const RouterLink = (props: LinkComponentProps) => (
    <a data-router="" {...props}>
      {props.children}
    </a>
  );

  it.each([
    ["BottomNav", <BottomNav items={items} linkComponent={RouterLink} />],
    ["Navbar", <Navbar brand="" links={links} linkComponent={RouterLink} />],
    [
      "Sidebar",
      <Sidebar sections={[{ id: "a", links }]} linkComponent={RouterLink} />,
    ],
    [
      "Breadcrumbs",
      <Breadcrumbs
        items={[...links, { label: "Actual" }]}
        linkComponent={RouterLink}
      />,
    ],
  ])("%s dibuja sus enlaces con ese componente", (_name, navigation) => {
    render(navigation);
    const link = screen.getByRole("link", { name: "Escalas" });
    expect(link).toHaveAttribute("data-router");
    expect(link).toHaveAttribute("href", "/escalas");
    expect(link.className).not.toBe("");
  });
});
