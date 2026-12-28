import { defineConfig } from 'cypress';
import { defineConfig as defineViteConfig } from 'vite';
import {
  addCucumberPreprocessorPlugin,
  afterRunHandler,
} from '@badeball/cypress-cucumber-preprocessor';
import { createCucumberFeaturePlugin } from '@wassert/cypress-cucumber-ct';

let cucumberConfig: Cypress.PluginConfigOptions | undefined;

export default defineConfig({
  component: {
    async setupNodeEvents(on, config) {
      await addCucumberPreprocessorPlugin(on, config, {
        omitAfterRunHandler: true,
      });

      cucumberConfig = config;
      on('after:run', async (results) => {
        if (results) await afterRunHandler(config, results);
      });

      return config;
    },
    // Cypress 16.6 accepts the bare Vite devServer at runtime. Its built-in
    // DevServerConfigOptions type requires a framework name.
    devServer: {
      bundler: 'vite',
      viteConfig: async () => {
        if (!cucumberConfig) {
          throw new Error('Cucumber configuration was not initialized.');
        }

        return defineViteConfig({
          // Exercise the freshly built local package on every run.
          optimizeDeps: { exclude: ['@wassert/cypress-cucumber-ct/stencil'] },
          plugins: [createCucumberFeaturePlugin(cucumberConfig)],
        });
      },
    } as unknown as Cypress.DevServerConfigOptions,
    specPattern: 'cypress/component/**/*.feature',
    supportFile: 'cypress/support/component.ts',
  },
});
