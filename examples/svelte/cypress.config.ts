import { defineConfig } from 'cypress';
import { fileURLToPath } from 'node:url';
import { defineConfig as defineViteConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { addCucumberPreprocessorPlugin, afterRunHandler } from '@badeball/cypress-cucumber-preprocessor';
import { createCucumberFeaturePlugin } from '@wassert/cypress-cucumber-ct';

let cucumberConfig: Cypress.PluginConfigOptions | undefined;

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
          // Exercise the freshly built local package on every run.
          optimizeDeps: { exclude: ['@wassert/cypress-cucumber-ct/svelte'] },
          resolve: { alias: { '@components': fileURLToPath(new URL('./src', import.meta.url)) } },
          plugins: [svelte({ compilerOptions: { customElement: true } }), createCucumberFeaturePlugin(cucumberConfig)],
        });
      },
    },
    specPattern: 'cypress/component/**/*.feature',
    supportFile: 'cypress/support/component.ts',
  },
});
