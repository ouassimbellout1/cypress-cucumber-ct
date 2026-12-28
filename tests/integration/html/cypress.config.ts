import { defineConfig } from 'cypress';
import { addCucumberPreprocessorPlugin, afterRunHandler } from '@badeball/cypress-cucumber-preprocessor';
import { createCucumberFeaturePlugin } from '@wassert/cypress-cucumber-ct/cucumber';

let cucumberConfig: Cypress.PluginConfigOptions | undefined;

export default defineConfig({
  expose: {
    messagesEnabled: true,
    messagesOutput: 'dist/cucumber-messages.ndjson',
    jsonEnabled: true,
    jsonOutput: 'dist/cucumber-report.json',
  },
  component: {
    async setupNodeEvents(on, config) {
      await addCucumberPreprocessorPlugin(on, config, { omitAfterRunHandler: true });
      cucumberConfig = config;
      on('after:run', async results => { if (results) await afterRunHandler(config, results); });
      return config;
    },
    // Cypress 16's Vite dev server accepts bare HTML at runtime. The built-in
    // DevServerConfigOptions union requires a framework name.
    devServer: {
      bundler: 'vite',
      viteConfig: async () => {
        if (!cucumberConfig) throw new Error('Cucumber configuration was not initialized.');
        return { plugins: [createCucumberFeaturePlugin(cucumberConfig)] };
      },
    } as unknown as Cypress.DevServerConfigOptions,
    supportFile: 'cypress/support/component.ts',
    specPattern: ['cypress/component/**/*.cy.ts', 'cypress/component/**/*.feature'],
  },
});
