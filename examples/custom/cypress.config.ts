import { defineConfig } from 'cypress';
import { addCucumberPreprocessorPlugin, afterRunHandler } from '@badeball/cypress-cucumber-preprocessor';
import { createCucumberFeaturePlugin } from '@wassert/cypress-cucumber-ct/cucumber';

let cucumberConfig: Cypress.PluginConfigOptions | undefined;

export default defineConfig({
  component: {
    async setupNodeEvents(on, config) {
      await addCucumberPreprocessorPlugin(on, config, { omitAfterRunHandler: true });
      cucumberConfig = config;
      on('after:run', async results => { if (results) await afterRunHandler(config, results); });
      return config;
    },
    // The bare Vite dev server is supported at runtime in Cypress 16.6.
    devServer: {
      bundler: 'vite',
      viteConfig: async () => {
        if (!cucumberConfig) throw new Error('Cucumber configuration was not initialized.');
        return { plugins: [createCucumberFeaturePlugin(cucumberConfig)] };
      },
    } as unknown as Cypress.DevServerConfigOptions,
    specPattern: 'cypress/component/**/*.feature',
    supportFile: 'cypress/support/component.ts',
  },
});
