import { defineConfig } from 'cypress';
import { defineConfig as defineViteConfig } from 'vite';
import {
  addCucumberPreprocessorPlugin,
  afterRunHandler,
} from '@badeball/cypress-cucumber-preprocessor';
import { createCucumberFeaturePlugin } from 'cypress-cucumber-vite-component-testing';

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
    devServer: {
      // Cypress 16's Vite config type requires a supported framework value.
      // The example mounts a Stencil custom element with its own cy.mount command.
      framework: 'react',
      bundler: 'vite',
      viteConfig: async () => {
        if (!cucumberConfig) {
          throw new Error('Cucumber configuration was not initialized.');
        }

        return defineViteConfig({
          plugins: [createCucumberFeaturePlugin(cucumberConfig)],
        });
      },
    },
    specPattern: 'cypress/component/**/*.feature',
    supportFile: 'cypress/support/component.ts',
  },
});
