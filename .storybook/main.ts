import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-a11y", "@storybook/addon-docs"],
  framework: {
    name: "@storybook/react-vite",
    // Monta cada componente dos veces, como una app en desarrollo: un efecto que no se limpia bien
    // (la pila de Modal, el foco) falla acá y no en la app.
    options: { strictMode: true },
  },
  core: { disableTelemetry: true },
  viteFinal: async (viteConfig) => ({
    ...viteConfig,
    // El modo librería de vite.config.ts es solo para empaquetar el paquete; Storybook
    // arma su propia app y no debe heredarlo.
    build: { ...viteConfig.build, lib: undefined },
  }),
};

export default config;
