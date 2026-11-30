import { describe, expect, it, vi } from "vitest";
import { focusTopModal, pushModal } from "./modalStack";

const nuevo = (nombre: string) => Symbol(nombre);

// Caso real: una confirmación abierta sobre un panel lateral. Escape tiene que cerrar solo la
// confirmación; al cerrarla, el panel vuelve a ser el de arriba.
describe("pushModal", () => {
  it("solo el último abierto está arriba, y al sacarlo vuelve a estarlo el anterior", () => {
    const panel = pushModal(nuevo("panel"));
    const confirmacion = pushModal(nuevo("confirmación"));
    expect(confirmacion.isTop()).toBe(true);
    expect(panel.isTop()).toBe(false);
    confirmacion.release();
    expect(panel.isTop()).toBe(true);
    panel.release();
  });

  it("sacar uno del medio no cambia cuál está arriba", () => {
    const primero = pushModal(nuevo("1"));
    const segundo = pushModal(nuevo("2"));
    const tercero = pushModal(nuevo("3"));
    segundo.release();
    expect(tercero.isTop()).toBe(true);
    tercero.release();
    expect(primero.isTop()).toBe(true);
    primero.release();
  });

  it("sacarlo dos veces no saca a otro", () => {
    const primero = pushModal(nuevo("1"));
    const segundo = pushModal(nuevo("2"));
    segundo.release();
    segundo.release();
    expect(primero.isTop()).toBe(true);
    primero.release();
  });
});

// Caso real: un Modal escrito dentro de otro y abiertos en el mismo render. React corre primero
// el efecto del hijo, así que el padre se apila después; igual tiene que quedar debajo.
describe("pushModal con modales anidados", () => {
  it("el padre que se apila después de su hijo queda debajo", () => {
    const tokenPanel = nuevo("panel");
    const tokenVisor = nuevo("visor");
    const visor = pushModal(tokenVisor, tokenPanel);
    const panel = pushModal(tokenPanel);
    expect(visor.isTop()).toBe(true);
    expect(panel.isTop()).toBe(false);
    visor.release();
    expect(panel.isTop()).toBe(true);
    panel.release();
  });

  it("también con nietos: el abuelo queda debajo de todos", () => {
    const abuelo = nuevo("abuelo");
    const padre = nuevo("padre");
    const nieto = nuevo("nieto");
    const entradaNieto = pushModal(nieto, padre);
    const entradaPadre = pushModal(padre, abuelo);
    const entradaAbuelo = pushModal(abuelo);
    expect(entradaNieto.isTop()).toBe(true);
    entradaNieto.release();
    expect(entradaPadre.isTop()).toBe(true);
    entradaPadre.release();
    expect(entradaAbuelo.isTop()).toBe(true);
    entradaAbuelo.release();
  });
});

// Caso real: al cerrar el modal de arriba, quien tenía el foco antes puede estar fuera del que
// queda debajo; solo ese tiene que recuperar el foco.
describe("focusTopModal", () => {
  it("avisa solo al de arriba, y a ninguno si no hay abiertos", () => {
    const recoverPanel = vi.fn();
    const recoverVisor = vi.fn();
    const panel = pushModal(nuevo("panel"), null, recoverPanel);
    const visor = pushModal(nuevo("visor"), null, recoverVisor);
    focusTopModal();
    expect(recoverVisor).toHaveBeenCalledTimes(1);
    expect(recoverPanel).not.toHaveBeenCalled();
    visor.release();
    focusTopModal();
    expect(recoverPanel).toHaveBeenCalledTimes(1);
    panel.release();
    focusTopModal();
    expect(recoverPanel).toHaveBeenCalledTimes(1);
  });
});
