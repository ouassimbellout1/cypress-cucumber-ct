import { createEsbuildPlugin } from '@badeball/cypress-cucumber-preprocessor/esbuild';
import esbuild from 'esbuild';
import type { Plugin } from 'vite';

export function createCucumberFeaturePlugin(
  config: Cypress.PluginConfigOptions,
): Plugin {
  return {
    name: 'cypress-cucumber-feature',
    enforce: 'pre',

    async transform(_code: string, id: string) {
      const featurePath = id.split('?')[0];

      if (!featurePath.endsWith('.feature')) {
        return null;
      }

      const result = await esbuild.build({
        entryPoints: [featurePath],
        bundle: true,
        format: 'esm',
        platform: 'browser',
        external: ['react', 'react/*', 'react-dom', 'react-dom/*', '*.vue', '*.svelte'],
        write: false,
        plugins: [createEsbuildPlugin(config)],
      });

      const output = result.outputFiles[0];
      if (!output) {
        throw new Error(`No JavaScript output was generated for "${featurePath}".`);
      }

      return {
        code: output.text,
        map: null,
      };
    },
  };
}
