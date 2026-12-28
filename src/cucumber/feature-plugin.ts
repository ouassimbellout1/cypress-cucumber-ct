import { createEsbuildPlugin } from '@badeball/cypress-cucumber-preprocessor/esbuild';
import esbuild from 'esbuild';
import type { Plugin } from 'vite';

// Vite must resolve framework runtimes and single-file components so they use
// the same instances and compiler plugins as the component support file.
const external = [
  'react', 'react/*', 'react-dom', 'react-dom/*',
  'vue', 'vue/*', '@vue/*', '*.vue',
  'svelte', 'svelte/*', '*.svelte',
];

export function createCucumberFeaturePlugin(config: Cypress.PluginConfigOptions): Plugin {
  return {
    name: 'cypress-cucumber-feature',
    enforce: 'pre',

    configureServer(server) {
      // Badeball reads the executing spec URL via XMLHttpRequest to locate
      // its source map. Vite otherwise serves raw Gherkin for a non-script
      // request to this extension; force the normal import transformation.
      server.middlewares.use((req, _res, next) => {
        if (req.method === 'GET' && req.url) {
          const [pathname, query = ''] = req.url.split('?', 2);
          const params = new URLSearchParams(query);
          if (pathname.endsWith('.feature') && !['import', 'raw', 'url'].some(key => params.has(key))) {
            req.url = `${pathname}?${query ? `${query}&` : ''}import`;
          }
        }
        next();
      });
    },

    async transform(_code: string, id: string) {
      const featurePath = id.split('?')[0];
      if (!featurePath.endsWith('.feature')) {
        return null;
      }

      // A virtual output path makes esbuild's source-map paths relative to
      // the feature file. No output files are written to disk.
      const result = await esbuild.build({
        entryPoints: [featurePath],
        outfile: `${featurePath}.js`,
        bundle: true,
        format: 'esm',
        platform: 'browser',
        external,
        sourcemap: 'external',
        write: false,
        plugins: [createEsbuildPlugin(config)],
      });

      const output = result.outputFiles.find(file => file.path.endsWith('.js'));
      const sourceMap = result.outputFiles.find(file => file.path.endsWith('.js.map'));
      if (!output || !sourceMap) {
        throw new Error(`No JavaScript output or source map was generated for "${featurePath}".`);
      }

      return { code: output.text, map: sourceMap.text };
    },
  };
}
