import { afterEach, describe, expect, it } from "vitest";
import { findOpener, watchPressedControl } from "./pressedControl";

const click = (selector: string) =>
  document
    .querySelector(selector)
    ?.dispatchEvent(new MouseEvent("click", { bubbles: true }));

// Caso real: en Safari un clic no da el foco, así que no se sabía quién había abierto un diálogo.
describe("findOpener", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("sin foco, es el último control apretado, aunque el clic sea en su ícono", () => {
    watchPressedControl();
    document.body.innerHTML = "<button><i></i></button><p></p>";
    click("i");
    expect(findOpener()).toBe(document.querySelector("button"));
    click("p");
    expect(findOpener()).toBeNull();
  });

  it("si algo tiene el foco, es ese", () => {
    watchPressedControl();
    document.body.innerHTML = "<button></button><input>";
    click("button");
    document.querySelector("input")?.focus();
    expect(findOpener()).toBe(document.querySelector("input"));
  });

  it("si el control ya no está en la página, no hay ninguno", () => {
    watchPressedControl();
    document.body.innerHTML = "<button></button>";
    click("button");
    document.body.innerHTML = "";
    expect(findOpener()).toBeNull();
  });
});
