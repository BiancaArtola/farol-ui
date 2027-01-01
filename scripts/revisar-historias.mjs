// Abre cada historia de Storybook en un navegador real y frena si alguna:
//  - escribe un error o una advertencia en la consola;
//  - tiene un problema de accesibilidad (axe: contraste, nombres, roles...);
//  - tiene un campo cuyo borde o texto de ejemplo no contrasta, que axe no mira (contraste.mjs);
//  - ensancha la página en un celular (scroll horizontal);
//  - pierde una alineación que ya se había roto antes (medidas.mjs).
// jsdom no calcula estilos ni posiciones: esto cubre lo que los tests no pueden ver.
//
// Se corre después de `npm run build-storybook`. Para revisar solo algunas: `npm run historias -- table`.
// CHROMIUM_PATH usa un Chromium ya instalado en vez del de `npx playwright install chromium`.
// NAVEGADOR elige el motor: chromium (por defecto), firefox o webkit, el de Safari.
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import * as navegadores from "playwright";
import { instalarContraste } from "./contraste.mjs";
import { MEDIDAS } from "./medidas.mjs";

const CARPETA = join(import.meta.dirname, "..", "storybook-static");
const PAGINAS_A_LA_VEZ = 4;
const NAVEGADOR = process.env.NAVEGADOR || "chromium";
const MARGEN_PX = 1;
const ESPERA_MAXIMA_MS = 15_000;
const ESCRITORIO = { width: 1280, height: 800 };
const CELULAR = { width: 375, height: 740 };
const VISTAS = [
  { nombre: "claro", tema: "light", viewport: ESCRITORIO },
  { nombre: "oscuro", tema: "dark", viewport: ESCRITORIO },
  { nombre: "celular", tema: "light", viewport: CELULAR },
];
const TIPOS = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
};
// Reglas de axe que miran la página entera: una historia suelta no tiene <main> ni <h1>.
const REGLAS_APAGADAS = [
  "region",
  "landmark-one-main",
  "page-has-heading-one",
  "heading-order",
  // Cuenta como visible el texto con aria-hidden: las iniciales de Avatar en UserMenu.
  "label-content-name-mismatch",
];

// WCAG no pide contraste a un control deshabilitado; axe no ve que este texto es parte de uno.
const TEXTO_DESHABILITADO = ":has(> input:disabled) > span";

const servir = async () => {
  const servidor = createServer(async (pedido, respuesta) => {
    const ruta = normalize(new URL(pedido.url, "http://localhost").pathname);
    try {
      const contenido = await readFile(join(CARPETA, ruta));
      respuesta.setHeader(
        "Content-Type",
        TIPOS[extname(ruta)] ?? "application/octet-stream",
      );
      respuesta.end(contenido);
    } catch {
      // El navegador pide /favicon.ico por su cuenta: no es un error de la historia.
      respuesta.statusCode = ruta === "/favicon.ico" ? 204 : 404;
      respuesta.end();
    }
  });
  await new Promise((resolve) => servidor.listen(0, "127.0.0.1", resolve));
  return servidor;
};

/** Corre dentro del navegador. */
const medir = async ({ tema, reglasApagadas, excluir }) => {
  const raiz = document.documentElement;
  raiz.setAttribute("data-theme", tema);
  // Dos cuadros: los paneles flotantes se reubican al cambiar el tamaño de la ventana.
  await new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve)),
  );
  const resultado = await window.axe.run(
    { exclude: [excluir] },
    {
      rules: Object.fromEntries(
        reglasApagadas.map((regla) => [regla, { enabled: false }]),
      ),
      resultTypes: ["violations"],
    },
  );
  return {
    violaciones: resultado.violations.map(
      ({ id, help, nodes }) => `${id}: ${help} (${nodes[0].target.join(" ")})`,
    ),
    campos: window.contraste.campos(),
    sobra: raiz.scrollWidth - raiz.clientWidth,
  };
};

const revisar = async (navegador, base, historia) => {
  const problemas = [];
  let vistaActual = VISTAS[0];
  const anotar = (problema) =>
    problemas.push(`${historia.id} [${vistaActual.nombre}] ${problema}`);
  const pagina = await navegador.newPage({
    viewport: vistaActual.viewport,
    reducedMotion: "reduce",
  });
  pagina.on("console", (mensaje) => {
    if (["error", "warning"].includes(mensaje.type())) {
      anotar(`consola: ${mensaje.text()} (${mensaje.location().url})`);
    }
  });
  pagina.on("pageerror", (error) => anotar(`error: ${error.message}`));
  try {
    // a11y.manual: el complemento de accesibilidad no corre axe solo, porque chocaría con este.
    await pagina.goto(
      `${base}/iframe.html?id=${historia.id}&viewMode=story&globals=a11y.manual:!true`,
    );
    await pagina.waitForSelector(".story-frame", {
      state: "attached",
      timeout: ESPERA_MAXIMA_MS,
    });
    await pagina.addScriptTag({ content: AXE });
    await pagina.evaluate(instalarContraste);
    // Sin transiciones: axe mediría un color a mitad de camino al cambiar de tema.
    await pagina.addStyleTag({
      content: "* { transition: none !important; animation: none !important; }",
    });
    for (const { medir: medida, mensaje, mouseEncima } of MEDIDAS.filter(
      (candidata) => candidata.historia === historia.id,
    )) {
      if (mouseEncima) {
        await pagina.hover(mouseEncima);
      }
      const valores = await pagina.evaluate(medida);
      // Con un solo valor no hay nada que comparar: la historia o el selector cambiaron.
      if (
        valores.length < 2 ||
        Math.max(...valores) - Math.min(...valores) > MARGEN_PX
      ) {
        anotar(`${mensaje} (${valores.map(Math.round).join(", ")})`);
      }
    }
    for (const vista of VISTAS) {
      vistaActual = vista;
      await pagina.setViewportSize(vista.viewport);
      const { violaciones, campos, sobra } = await pagina.evaluate(medir, {
        tema: vista.tema,
        reglasApagadas: REGLAS_APAGADAS,
        excluir: TEXTO_DESHABILITADO,
      });
      violaciones.forEach(anotar);
      campos.forEach(anotar);
      if (sobra > 0) {
        anotar(`la página se ensancha ${sobra} px`);
      }
    }
  } catch (error) {
    anotar(`no se pudo revisar: ${error.message}`);
  } finally {
    await pagina.close();
  }
  return problemas;
};

const AXE = await readFile(
  fileURLToPath(import.meta.resolve("axe-core/axe.min.js")),
  "utf8",
);
const filtro = process.argv[2] ?? "";
if (!["chromium", "firefox", "webkit"].includes(NAVEGADOR)) {
  throw new Error(`NAVEGADOR no reconocido: ${NAVEGADOR}`);
}
const indice = JSON.parse(await readFile(join(CARPETA, "index.json"), "utf8"));
// Una medida cuya historia ya no existe dejaría de correr sin que nadie se entere.
for (const { historia } of MEDIDAS) {
  if (!indice.entries[historia]) {
    throw new Error(`medidas.mjs usa una historia que no existe: ${historia}`);
  }
}
const historias = Object.values(indice.entries).filter(
  ({ type, id }) => type === "story" && id.includes(filtro),
);
if (historias.length === 0) {
  throw new Error(`No hay historias para revisar con "${filtro}".`);
}

const servidor = await servir();
const navegador = await navegadores[NAVEGADOR].launch({
  executablePath:
    (NAVEGADOR === "chromium" && process.env.CHROMIUM_PATH) || undefined,
});
const pendientes = [...historias];
const problemas = [];
const base = `http://127.0.0.1:${servidor.address().port}`;

await Promise.all(
  Array.from({ length: PAGINAS_A_LA_VEZ }, async () => {
    for (
      let historia = pendientes.shift();
      historia;
      historia = pendientes.shift()
    ) {
      problemas.push(...(await revisar(navegador, base, historia)));
    }
  }),
);
await navegador.close();
servidor.close();

if (problemas.length > 0) {
  console.error(problemas.sort().join("\n"));
  console.error(
    `\n${problemas.length} problemas en ${historias.length} historias.`,
  );
  process.exitCode = 1;
} else {
  console.log(
    `${NAVEGADOR}: ${historias.length} historias revisadas en ${VISTAS.length} vistas, sin problemas.`,
  );
}
