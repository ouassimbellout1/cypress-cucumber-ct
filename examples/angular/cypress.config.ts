import { defineConfig } from 'cypress';
import { createRequire } from 'node:module';
import { addCucumberPreprocessorPlugin, afterRunHandler } from '@badeball/cypress-cucumber-preprocessor';

const require = createRequire(import.meta.url);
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
    devServer: {
      framework: 'angular',
      bundler: 'webpack',
      options: {
        projectConfig: {
          root: '',
          sourceRoot: 'src',
          buildOptions: {
            outputPath: 'dist/angular-app',
            index: 'src/index.html',
            main: 'src/main.ts',
            tsConfig: 'tsconfig.json',
            polyfills: [],
            assets: [],
            styles: [],
          },
        },
      },
      webpackConfig: async () => {
        if (!cucumberConfig) throw new Error('Cucumber configuration was not initialized.');
        return {
          module: {
            rules: [{
              test: /\.feature$/,
              use: [{ loader: require.resolve('@badeball/cypress-cucumber-preprocessor/webpack'), options: cucumberConfig }],
            }],
          },
        };
      },
    },
    specPattern: 'cypress/component/**/*.feature',
    supportFile: 'cypress/support/component.ts',
  },
});
