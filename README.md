# @wassims/cypress-cucumber-ct

Use Cucumber `.feature` files in Cypress Component Testing with a Vite dev server.

The package provides a Vite plugin that:

- recognizes `.feature` files;
- transforms them with Esbuild;
- uses `@badeball/cypress-cucumber-preprocessor` to generate browser-compatible JavaScript.

## Installation

```bash
npm install -D @wassims/cypress-cucumber-ct
```

The package expects these peer dependencies to be installed in your project:

- `@badeball/cypress-cucumber-preprocessor`
- `cypress`
- `esbuild`
- `vite`

## Usage

Initialize the Cucumber preprocessor in `setupNodeEvents`, then pass its configuration to the plugin:

```ts
import { defineConfig } from 'cypress';
import { defineConfig as defineConfigVite } from 'vite';
import {
  addCucumberPreprocessorPlugin,
  afterRunHandler,
} from '@badeball/cypress-cucumber-preprocessor';
import { createCucumberFeaturePlugin } from '@wassims/cypress-cucumber-ct';

let cucumberConfig: Cypress.PluginConfigOptions | undefined;

export default defineConfig({
  component: {
    async setupNodeEvents(on, config) {
      await addCucumberPreprocessorPlugin(on, config, {
        omitAfterRunHandler: true,
      });

      cucumberConfig = config;

      on('after:run', async (results) => {
        if (results) {
          await afterRunHandler(config, results);
        }
      });

      return config;
    },

    devServer: {
      bundler: 'vite',
      viteConfig: async () => {
        if (!cucumberConfig) {
          throw new Error('Cucumber configuration was not initialized.');
        }

        return defineConfigVite({
          plugins: [createCucumberFeaturePlugin(cucumberConfig)],
        });
      },
    },

    specPattern: 'cypress/component/**/*.feature',
  },
});
```

The plugin only handles `.feature` files. Other Vite transforms continue to run normally.
The `specPattern` above is an example; adjust it to the location of the project's
feature files. In this repository, component features are stored under
`cypress/components/features/**/*.feature`.

## Examples

The examples cover [React](./examples/react/), [Vue](./examples/vue/), [Svelte](./examples/svelte/), and [Stencil](./examples/stencil/). Cypress currently labels its Svelte component support as alpha.

Register the Cypress framework mount function in the support file. React uses:

```ts
import { mount } from 'cypress/react';
import { registerReactMount } from '@wassims/cypress-cucumber-ct/react';

registerReactMount(mount);
```

Each example's Cucumber step mounts a button from an HTML string:

```ts
Given('the button is mounted', () => cy.mount('<button></button>'));
```

For React, Vue, and Svelte, the adapter sends HTML strings to Cypress's component root and still delegates framework components to Cypress's framework mount function. Stencil mounts HTML directly into the component root. Each example clicks the button and checks that it remains visible.

- React: `@wassims/cypress-cucumber-ct/react`
- Vue: `@wassims/cypress-cucumber-ct/vue`
- Svelte: `@wassims/cypress-cucumber-ct/svelte`
- Stencil custom elements: `@wassims/cypress-cucumber-ct/stencil`

The Stencil application still needs to call `defineCustomElements()` to register its custom elements.

## API

### `createCucumberFeaturePlugin(config)`

Creates a Vite plugin for a Cypress component-testing project.

- `config`: the `Cypress.PluginConfigOptions` object returned by Cypress `setupNodeEvents`.

The plugin returns a standard Vite `Plugin`.

## Release 0.1.6

Updates the package usage example and makes the build lifecycle work with npm
and pnpm.
