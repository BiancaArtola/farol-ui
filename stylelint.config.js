import reglasDeFarol from "./lint/stylelint-farol.js";

/** @type {import("stylelint").Config} */
export default {
  ignoreFiles: ["dist/**", "storybook-static/**", ".claude/worktrees/**"],
  plugins: reglasDeFarol,
  // Una excepción se escribe al lado del código y siempre con su motivo.
  reportDescriptionlessDisables: true,
  reportNeedlessDisables: true,
  reportInvalidScopeDisables: true,
  rules: {
    "farol/sin-pisar-compuestas": true,
    "farol/panel-fijo": true,
    "farol/tabla-sin-descendientes": true,
    "declaration-property-value-disallowed-list": [
      // "Noviembre De 2026" (0.13.0): en español no se capitaliza cada palabra.
      { "text-transform": ["capitalize"] },
      {
        message:
          'En español "capitalize" pone mayúsculas de más: usar ::first-letter con "uppercase".',
      },
    ],
  },
};
