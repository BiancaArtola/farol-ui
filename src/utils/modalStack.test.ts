import { describe, expect, it, vi } from "vitest";
import { focusTopModal, pushModal } from "./modalStack";

const crearToken = (nombre: string) => Symbol(nombre);

// Caso real: una confirmación abierta sobre un panel lateral. Escape tiene que cerrar solo la
// confirmación; al cerrarla, el panel vuelve a ser el de arriba.
describe("pushModal", () => {
  it("solo el último abierto está arriba, y al sacarlo vuelve a estarlo el anterior", () => {
    const panel = pushModal(crearToken("panel"));
    const confirmacion = pushModal(crearToken("confirmación"));
    expect(confirmacion.isTop()).toBe(true);
    expect(panel.isTop()).toBe(false);
    confirmacion.release();
    expect(panel.isTop()).toBe(true);
    panel.release();
  });

  it("sacar uno del medio no cambia cuál está arriba", () => {
    const primero = pushModal(crearToken("1"));
    const segundo = pushModal(crearToken("2"));
    const tercero = pushModal(crearToken("3"));
    segundo.release();
    expect(tercero.isTop()).toBe(true);
    tercero.release();
    expect(primero.isTop()).toBe(true);
    primero.release();
  });

  it("sacarlo dos veces no saca a otro", () => {
    const primero = pushModal(crearToken("1"));
    const segundo = pushModal(crearToken("2"));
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
    const tokenPanel = crearToken("panel");
    const tokenVisor = crearToken("visor");
    const visor = pushModal(tokenVisor, tokenPanel);
    const panel = pushModal(tokenPanel);
    expect(visor.isTop()).toBe(true);
    expect(panel.isTop()).toBe(false);
    visor.release();
    expect(panel.isTop()).toBe(true);
    panel.release();
  });

  it("también con nietos: el abuelo queda debajo de todos", () => {
    const abuelo = crearToken("abuelo");
    const padre = crearToken("padre");
    const nieto = crearToken("nieto");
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
    const panel = pushModal(crearToken("panel"), null, {
      recoverFocus: recoverPanel,
    });
    const visor = pushModal(crearToken("visor"), null, {
      recoverFocus: recoverVisor,
    });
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

// Caso real: un panel que se abre ya mostrando una captura se apila después que ella; las
// posiciones se tienen que reasignar o el panel la taparía.
describe("capas de la pila", () => {
  it("avisa las posiciones al apilar en el medio y al sacar", () => {
    const tokenPanel = crearToken("panel");
    const layers: Record<string, number> = {};
    const visor = pushModal(crearToken("visor"), tokenPanel, {
      setLayer: (layer) => (layers.visor = layer),
    });
    expect(layers).toEqual({ visor: 0 });
    const panel = pushModal(tokenPanel, null, {
      setLayer: (layer) => (layers.panel = layer),
    });
    expect(layers).toEqual({ panel: 0, visor: 1 });
    panel.release();
    expect(layers.visor).toBe(0);
    visor.release();
  });
});

// Caso real: un solo Escape cerraba los dos modales en el navegador, porque el de abajo quedaba
// arriba mientras el mismo evento todavía se estaba repartiendo.
describe("claim", () => {
  it("un evento lo usa un solo diálogo, aunque el siguiente quede arriba", () => {
    const panel = pushModal(crearToken("panel"));
    const visor = pushModal(crearToken("visor"));
    const escape = {};
    expect(panel.claim(escape)).toBe(false);
    expect(visor.claim(escape)).toBe(true);
    visor.release();
    expect(panel.claim(escape)).toBe(false);
    expect(panel.claim({})).toBe(true);
    panel.release();
  });
});

// Caso real: panel y captura abiertos a la vez desde un botón. Al cerrar el panel, el foco tiene
// que volver al botón y no a un elemento de la captura que ya no existe.
describe("opener", () => {
  it("el padre que se apila debajo hereda el de su hijo, también con nietos", () => {
    const boton = {} as HTMLElement;
    const adentro = {} as HTMLElement;
    const abuelo = crearToken("abuelo");
    const padre = crearToken("padre");
    const nieto = pushModal(crearToken("nieto"), padre, { opener: boton });
    const medio = pushModal(padre, abuelo, { opener: adentro });
    const base = pushModal(abuelo, null, { opener: adentro });
    // toBe y no toEqual: los dos son objetos vacíos y toEqual no los distingue.
    expect(nieto.opener).toBe(boton);
    expect(medio.opener).toBe(boton);
    expect(base.opener).toBe(boton);
    nieto.release();
    medio.release();
    base.release();
  });

  it("uno abierto después conserva el suyo", () => {
    const afuera = {} as HTMLElement;
    const enElPanel = {} as HTMLElement;
    const tokenPanel = crearToken("panel");
    const panel = pushModal(tokenPanel, null, { opener: afuera });
    const confirmacion = pushModal(crearToken("confirmación"), tokenPanel, {
      opener: enElPanel,
    });
    expect(confirmacion.opener).toBe(enElPanel);
    confirmacion.release();
    panel.release();
  });
});
