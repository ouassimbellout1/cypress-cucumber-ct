import { defineConfig } from 'cypress';
import {
  createLogger,
  defineConfig as defineViteConfig,
  type LogOptions,
} from 'vite';
import {
  addCucumberPreprocessorPlugin,
  afterRunHandler,
} from '@badeball/cypress-cucumber-preprocessor';
import { createCucumberFeaturePlugin } from 'cypress-cucumber-vite-component-testing';

let cucumberConfig: Cypress.PluginConfigOptions | undefined;
const componentViteLogger = createLogger();
const originalViteWarn = componentViteLogger.warn.bind(componentViteLogger);

componentViteLogger.warn = (message: string, options?: LogOptions): void => {
  if (
    message.includes(
      'cypress-cucumber-preprocessor: Unable to find source mapping URL within the response.',
    )
  ) {
    return;
  }

  originalViteWarn(message, options);
};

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
      bundler: 'vite',
      viteConfig: async () => {
        if (!cucumberConfig) {
          throw new Error('Cucumber configuration was not initialized.');
        }

        return defineViteConfig({
          customLogger: componentViteLogger,
          plugins: [createCucumberFeaturePlugin(cucumberConfig)],
        });
      },
    } as any,
    specPattern: 'cypress/component/**/*.feature',
    supportFile: 'cypress/support/component.ts',
  },
});
