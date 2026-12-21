import { defineConfig } from 'cypress';
import { fileURLToPath } from 'node:url';
import { createLogger, defineConfig as defineViteConfig, type LogOptions } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { addCucumberPreprocessorPlugin, afterRunHandler } from '@badeball/cypress-cucumber-preprocessor';
import { createCucumberFeaturePlugin } from '@wassimsfrom/cypress-cucumber-ct';

let cucumberConfig: Cypress.PluginConfigOptions | undefined;
const componentViteLogger = createLogger();
const originalViteWarn = componentViteLogger.warn.bind(componentViteLogger);
componentViteLogger.warn = (message: string, options?: LogOptions): void => {
  if (message.includes('cypress-cucumber-preprocessor: Unable to find source mapping URL within the response.')) return;
  originalViteWarn(message, options);
};

export default defineConfig({
  component: {
    async setupNodeEvents(on, config) {
      await addCucumberPreprocessorPlugin(on, config, { omitAfterRunHandler: true });
      cucumberConfig = config;
      on('after:run', async (results) => { if (results) await afterRunHandler(config, results); });
      return config;
    },
    devServer: {
      framework: 'svelte',
      bundler: 'vite',
      viteConfig: async () => {
        if (!cucumberConfig) throw new Error('Cucumber configuration was not initialized.');
        return defineViteConfig({
          customLogger: componentViteLogger,
          resolve: { alias: { '@components': fileURLToPath(new URL('./src', import.meta.url)) } },
          plugins: [svelte(), createCucumberFeaturePlugin(cucumberConfig)],
        });
      },
    },
    specPattern: 'cypress/component/**/*.feature',
    supportFile: 'cypress/support/component.ts',
  },
});
