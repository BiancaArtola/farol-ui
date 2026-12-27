import js from "@eslint/js";
import jsxA11y from "eslint-plugin-jsx-a11y";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import tseslint from "typescript-eslint";

// Cada regla frena un error que ya llegó a una versión publicada (el caso, entre paréntesis). Se
// prueban en lint/lint.test.ts. Si algo que ya existe resuelve el caso, el mensaje lo nombra.
const TECLADO_GLOBAL = {
  // (0.13 y antes: Escape cerraba a la vez el menú y el Modal, o dos Modal apilados.)
  selector:
    "CallExpression[callee.property.name='addEventListener'][arguments.0.value=/^key/]",
  message:
    "Las teclas globales van por useDismiss o la pila de Modal: así Escape cierra solo la capa de arriba.",
};
const CASOS_PASADOS = [
  TECLADO_GLOBAL,
  {
    // Una opción de lista (role="option") recibe el teclado desde su campo.
    // (0.21 y antes: las filas de Table con onRowClick no se podían abrir con el teclado.)
    selector:
      "JSXOpeningElement[name.name=/^(tr|td|th|li|div|span|p|section|article)$/]:not(:has(> JSXAttribute[name.name='onKeyDown'])):not(:has(> JSXAttribute[name.name='role'][value.value='option'])) > JSXAttribute[name.name='onClick']",
    message:
      "Lo que se hace con clic se hace con teclado: usar un <button>, un <a> o, en una fila, clickableRowProps.",
  },
  {
    // (0.20 y antes: la flecha "↕" de Table cambiaba de tamaño según la fuente del sistema.)
    selector: "JSXText[value=/[\\u2190-\\u21ff\\u25a0-\\u25ff]/]",
    message:
      "Una flecha o un triángulo va como SVG: el glifo cambia con la fuente.",
  },
  {
    selector: "Literal[value=/^\\s*[\\u2190-\\u21ff\\u25a0-\\u25ff]\\s*$/]",
    message:
      "Una flecha o un triángulo va como SVG: el glifo cambia con la fuente.",
  },
  ...[
    "Literal[value=PALABRAS]",
    "JSXText[value=PALABRAS]",
    "TemplateElement[value.raw=PALABRAS]",
  ].map((selector) => ({
    // (0.21 y antes: "Close", "Dismiss", "No data", "Showing 5 of 9" en una librería en español.)
    selector: selector.replace(
      "PALABRAS",
      "/^\\s*(Accept|Add|Apply|Cancel|Clear|Close|Confirm|Dismiss|Filter|Loading|Next|No (data|results)|Notifications|Open|Page|Previous|Remove|Required|Search|Select|Show|Showing|Sort)\\b/",
    ),
    message:
      "Los textos por defecto van en español (y se reemplazan con una prop).",
  })),
];

export default tseslint.config(
  // .claude/worktrees son copias enteras del repo: sin esto se revisan (y testean) varias veces.
  {
    ignores: ["dist", "node_modules", "storybook-static", ".claude/worktrees"],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  jsxA11y.flatConfigs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: { globals: { ...globals.browser } },
    plugins: { "react-hooks": reactHooks },
    rules: {
      // Solo las dos reglas clásicas: el set completo de v7 apunta al React Compiler
      // y marca patrones válidos de esta librería (por ejemplo, enfocar un nodo en un efecto).
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",
      "@typescript-eslint/no-explicit-any": "error",
      // Nombres descriptivos: `event`, no `e`. `i`, `x`/`y`, `id` (atributo HTML) y `cx` (helper de clases) se permiten.
      "id-length": [
        "error",
        {
          min: 3,
          properties: "never",
          exceptions: ["i", "x", "y", "_", "id", "cx"],
        },
      ],
      "@typescript-eslint/ban-ts-comment": [
        "error",
        { "ts-expect-error": "allow-with-description" },
      ],
      "max-lines": [
        "warn",
        { max: 500, skipBlankLines: true, skipComments: true },
      ],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["**/*.test.{ts,tsx}", "**/*.stories.tsx"],
    rules: { "no-restricted-syntax": ["error", ...CASOS_PASADOS] },
  },
  {
    // Las dos piezas que escuchan el teclado en nombre del resto.
    files: ["src/components/Modal/Modal.tsx", "src/utils/useDismiss.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...CASOS_PASADOS.filter((caso) => caso !== TECLADO_GLOBAL),
      ],
    },
  },
  {
    files: ["**/*.test.{ts,tsx}"],
    rules: {
      "max-lines": [
        "warn",
        { max: 700, skipBlankLines: true, skipComments: true },
      ],
    },
  },
  {
    files: ["*.config.{js,ts}", "lint/**", "scripts/**"],
    // Los scripts también corren código dentro del navegador (page.evaluate).
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
);
