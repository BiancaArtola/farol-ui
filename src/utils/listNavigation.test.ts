import { describe, expect, it } from "vitest";
import {
  getNextEnabledIndex,
  getTypeaheadIndex,
  isListNavigationKey,
  isTypeaheadKey,
} from "./listNavigation";

const items = [{}, { disabled: true }, {}, {}];

// Caso real: un menú "Acciones" con Editar, Duplicar (no disponible), Archivar y Eliminar.
// Las flechas tienen que saltear lo que no se puede elegir y dar la vuelta en los extremos.
describe("getNextEnabledIndex", () => {
  it("ArrowDown avanza salteando los deshabilitados", () => {
    expect(getNextEnabledIndex(items, 0, "ArrowDown")).toBe(2);
  });

  it("ArrowDown da la vuelta desde el último", () => {
    expect(getNextEnabledIndex(items, 3, "ArrowDown")).toBe(0);
  });

  it("ArrowUp retrocede y da la vuelta desde el primero", () => {
    expect(getNextEnabledIndex(items, 2, "ArrowUp")).toBe(0);
    expect(getNextEnabledIndex(items, 0, "ArrowUp")).toBe(3);
  });

  it("Home y End van a los extremos habilitados", () => {
    expect(getNextEnabledIndex(items, 2, "Home")).toBe(0);
    expect(getNextEnabledIndex(items, 0, "End")).toBe(3);
  });

  it("sin foco previo, ArrowDown va al primero y ArrowUp al último", () => {
    expect(getNextEnabledIndex(items, -1, "ArrowDown")).toBe(0);
    expect(getNextEnabledIndex(items, -1, "ArrowUp")).toBe(3);
  });

  it("devuelve -1 si no hay ítems habilitados", () => {
    expect(getNextEnabledIndex([{ disabled: true }], 0, "ArrowDown")).toBe(-1);
    expect(getNextEnabledIndex([], -1, "Home")).toBe(-1);
  });
});

describe("isListNavigationKey", () => {
  it("reconoce solo las teclas de navegación", () => {
    expect(isListNavigationKey("ArrowDown")).toBe(true);
    expect(isListNavigationKey("Enter")).toBe(false);
  });
});

// Caso real: el menú de una fila con Editar, Duplicar, Archivar y Eliminar; se escribe "a" para ir a Archivar.
describe("getTypeaheadIndex", () => {
  const menu = [
    { text: "Editar" },
    { text: "Duplicar", disabled: true },
    { text: "Archivar" },
    { text: "Árbol de cambios" },
    { text: "Eliminar" },
  ];

  it("va al primer ítem que empieza con la letra", () => {
    expect(getTypeaheadIndex(menu, -1, "e")).toBe(0);
    expect(getTypeaheadIndex(menu, 0, "a")).toBe(2);
  });

  it("ignora mayúsculas y tildes", () => {
    expect(getTypeaheadIndex(menu, 2, "Á")).toBe(3);
    expect(getTypeaheadIndex(menu, 2, "arbol")).toBe(3);
  });

  it("repetir la misma letra recorre los ítems que empiezan con ella y da la vuelta", () => {
    expect(getTypeaheadIndex(menu, 2, "a")).toBe(3);
    expect(getTypeaheadIndex(menu, 3, "aa")).toBe(2);
    expect(getTypeaheadIndex(menu, 0, "ee")).toBe(4);
    expect(getTypeaheadIndex(menu, 4, "e")).toBe(0);
  });

  it("varias letras distintas buscan desde el ítem actual, que puede ser el mismo", () => {
    expect(getTypeaheadIndex(menu, 2, "arch")).toBe(2);
    expect(getTypeaheadIndex(menu, 4, "ed")).toBe(0);
  });

  it("saltea los deshabilitados", () => {
    expect(getTypeaheadIndex(menu, -1, "d")).toBe(-1);
  });

  it("devuelve -1 si nada coincide o no hay texto", () => {
    expect(getTypeaheadIndex(menu, 0, "z")).toBe(-1);
    expect(getTypeaheadIndex(menu, 0, "")).toBe(-1);
    expect(getTypeaheadIndex([], -1, "a")).toBe(-1);
  });
});

describe("isTypeaheadKey", () => {
  const key = (value: string, mods = {}) => ({
    key: value,
    ctrlKey: false,
    altKey: false,
    metaKey: false,
    ...mods,
  });

  it("acepta caracteres sueltos y rechaza teclas con nombre o con atajos", () => {
    expect(isTypeaheadKey(key("g"))).toBe(true);
    expect(isTypeaheadKey(key(" "))).toBe(true);
    expect(isTypeaheadKey(key("Enter"))).toBe(false);
    expect(isTypeaheadKey(key("ArrowDown"))).toBe(false);
    expect(isTypeaheadKey(key("c", { ctrlKey: true }))).toBe(false);
    expect(isTypeaheadKey(key("c", { metaKey: true }))).toBe(false);
  });
});
