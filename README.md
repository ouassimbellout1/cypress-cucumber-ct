# @wassert/cypress-cucumber-ct

[![Build](https://img.shields.io/github/actions/workflow/status/ouassimbellout1/cypress-cucumber-ct/publish-packages.yml?branch=main&label=Build&logo=github)](https://github.com/ouassimbellout1/cypress-cucumber-ct/actions/workflows/publish-packages.yml)
[![npm version](https://img.shields.io/npm/v/@wassert/cypress-cucumber-ct.svg)](https://www.npmjs.com/package/@wassert/cypress-cucumber-ct)
[![npm downloads](https://img.shields.io/npm/dm/@wassert/cypress-cucumber-ct.svg)](https://www.npmjs.com/package/@wassert/cypress-cucumber-ct)
[![GitHub license](https://img.shields.io/github/license/ouassimbellout1/cypress-cucumber-ct)](./LICENSE)

Run Gherkin feature files in Cypress Component Testing and use one `cy.mount()` command with HTML, framework or custom renderers.

The package includes a Vite plugin for Cucumber feature files and mount adapters for React, Vue, Svelte, Stencil and Angular. Angular uses Cypress's Webpack devServer and Badeball's Webpack loader.

[npm package](https://www.npmjs.com/package/@wassert/cypress-cucumber-ct) · [Examples](#examples) · [API documentation](./docs/api.md) · [Report an issue](https://github.com/ouassimbellout1/cypress-cucumber-ct/issues)

## Install

Install the package and the Cypress, Cucumber and Vite dependencies used by the Vite integration:

```sh
npm install --save-dev @wassert/cypress-cucumber-ct cypress vite esbuild @badeball/cypress-cucumber-preprocessor
```

Install the Cypress component-testing package and Vite plugin for your framework as well. For Angular, follow the [Angular example](./examples/angular/README.md), which uses Angular DevKit and Webpack.

The package's peer dependency ranges are `@badeball/cypress-cucumber-preprocessor >=28`, `cypress >=16`, `esbuild >=0.23` and `vite >=8`.

You can also keep Cypress tests in a separate QA project and install your component library as a package. See the [standalone project guide](./docs/standalone-project.md).

## Quick start: Vue with Vite

This setup discovers `.feature` files under `cypress/component`, compiles them through Vite, and registers Cypress's native Vue renderer for `cy.mount()`.

### 1. Configure Cypress

In `cypress.config.ts`, initialize Badeball in `setupNodeEvents` and pass the resulting Cypress configuration to the Cucumber Vite plugin:

```ts
import { defineConfig } from 'cypress';
import { defineConfig as defineViteConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { addCucumberPreprocessorPlugin } from '@badeball/cypress-cucumber-preprocessor';
import { createCucumberFeaturePlugin } from '@wassert/cypress-cucumber-ct/cucumber';

let cucumberConfig: Cypress.PluginConfigOptions | undefined;

export default defineConfig({
  component: {
    async setupNodeEvents(on, config) {
      await addCucumberPreprocessorPlugin(on, config);
      cucumberConfig = config;
      return config;
    },
    devServer: {
      framework: 'vue',
      bundler: 'vite',
      viteConfig: async () => {
        if (!cucumberConfig) throw new Error('Cucumber configuration was not initialized.');
        return defineViteConfig({
          plugins: [vue(), createCucumberFeaturePlugin(cucumberConfig)],
        });
      },
    },
    specPattern: 'cypress/component/**/*.feature',
    supportFile: 'cypress/support/component.ts',
  },
});
```

Keep your framework's existing Vite plugins in the `plugins` array. The Cucumber plugin handles `.feature` files; Vite continues to process your application and component files.

### 2. Register the renderer

In `cypress/support/component.ts`, register the renderer that matches your project:

```ts
import { mount } from 'cypress/vue';
import { registerVueAdapter } from '@wassert/cypress-cucumber-ct/vue';

registerVueAdapter(mount);
```

Use `cypress/react` with `registerReactAdapter`, or `cypress/svelte` with `registerSvelteAdapter` for those frameworks. The support file runs before the feature's step definitions.

### 3. Write a feature and its steps

Create `cypress/component/button.feature`:

```gherkin
Feature: Button
  Scenario: Clicking the button increments its count
    Given the button is mounted
    When I click the button
    Then the count is 5
```

In a step definition, call `cy.mount()` with the component and options expected by the native framework renderer:

```ts
import { Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import Button from '../../../src/Button.vue';

Given('the button is mounted', () => {
  cy.mount(Button, { props: { initial: 4 } });
});
When('I click the button', () => cy.get('button').click());
Then('the count is {int}', (count: number) => {
  cy.get('button').should('have.text', String(count));
});
```

Run the feature with:

```sh
npx cypress run --component --browser chrome
```

## Mount commands

`cy.mount(component, options)` forwards its arguments to the selected renderer. The component type, options and yielded value follow that renderer's Cypress API.

```ts
cy.mount(Button, { props: { initial: 4 } }); // Vue example
cy.mount('<button>Save</button>'); // HTML fallback when no framework adapter is registered
```

Use `cy.mountHtml(markup)` to request HTML explicitly, including when a framework adapter is registered:

```ts
cy.mountHtml('<button>Save</button>');
```

The framework examples also show how each framework can expose a component as a Custom Element and use the same markup call, `cy.mount('<button-component></button-component>')`. See the [examples](#examples) for those registrations.

With no renderer registered, `cy.mount()` uses the HTML renderer. One registered adapter is selected automatically. If you register multiple adapters, choose one with `configureMount({ framework: 'vue' })`; otherwise Cypress reports a configuration error.

## Framework setup

| Project | Renderer setup |
| --- | --- |
| HTML | Uses the built-in HTML renderer; no adapter registration required. |
| React | `registerReactAdapter(mount)` with `mount` from `cypress/react`. |
| Vue | `registerVueAdapter(mount)` with `mount` from `cypress/vue`. |
| Svelte | `registerSvelteAdapter(mount)` with `mount` from `cypress/svelte`. |
| Stencil | Import `@wassert/cypress-cucumber-ct/stencil` and call Stencil's generated `defineCustomElements()`. |
| Angular | `registerAngularAdapter(mount)` with `mount` from `cypress/angular`; configure the official Angular Webpack devServer and Badeball's Webpack loader. |
| Custom | Register a renderer with `registerMountAdapter({ name, mount })`. |

Vite projects use `createCucumberFeaturePlugin(config)` in their Vite configuration. Angular uses its Webpack loader for `.feature` files instead. Full configurations are available in the linked examples.

## Custom renderer

Use the Core entry when an application has its own mount function:

```ts
import { registerMountAdapter } from '@wassert/cypress-cucumber-ct/mount';
import { mountCounter } from './counter-adapter';

registerMountAdapter({ name: 'counter', mount: mountCounter });
```

The adapter receives the arguments passed to `cy.mount()` and returns the renderer's result. It owns framework-specific setup and cleanup. See the [custom counter example](./examples/custom/README.md).

## Examples

Each example has its own dependencies, Cypress configuration, feature and step definitions:

- [React](./examples/react/README.md)
- [Vue](./examples/vue/README.md)
- [Svelte](./examples/svelte/README.md)
- [Stencil](./examples/stencil/README.md)
- [Angular](./examples/angular/README.md)
- [Custom renderer](./examples/custom/README.md)

## Automatic versioning

On every push to `main`, GitHub Actions runs validation and then publishes to npm. If `package.json` contains a version newer than npm, the workflow publishes that requested version. Otherwise, it checks the commit messages in the push:

| Commit message | Version change | Example |
| --- | --- | --- |
| `feat: add Angular support` | Minor | `0.2.0` → `0.3.0` |
| `fix: handle empty markup` | Patch | `0.2.0` → `0.2.1` |
| `feat!: replace the mount API` or a `BREAKING CHANGE:` footer | Major | `0.2.0` → `1.0.0` |

Other commit types such as `docs:`, `chore:` and `refactor:` produce a patch. A push containing multiple commits uses the highest applicable increment: major, then minor, then patch. Use Conventional Commit prefixes so the workflow can choose the intended version.

Maintainers can also start the workflow manually from the `main` branch, enable `publish`, and choose `patch`, `minor` or `major`. A `package.json` version newer than npm takes precedence over that selection. The workflow commits a version bump after publication when it changed `package.json` or `package-lock.json`. It publishes to npm; it does not create a GitHub Release or tag. The repository needs an `NPM_TOKEN` Actions secret and must allow the GitHub Actions bot to push the version update to `main`.

## Documentation

- [Public API](./docs/api.md)
- [Adapter contract and examples](./docs/adapters.md)
- [Migration guide](./docs/migration.md)
- [Standalone Cypress test project](./docs/standalone-project.md)
- [Architecture](./docs/architecture.md)
- [Changelog](./CHANGELOG.md)

## Troubleshooting

- If Cypress cannot find a feature, check that its path matches `component.specPattern`.
- If step definitions are missing, confirm they are in a Badeball-supported step-definition path and that the Cucumber plugin is initialized in `setupNodeEvents`.
- For Angular, follow the Webpack setup in the [Angular example](./examples/angular/README.md); the Vite feature plugin is for Vite dev servers.
- Stencil requires `defineCustomElements()` to run before its Custom Element is mounted.

To report an issue, include the Cypress and framework versions, the relevant configuration and steps to reproduce.
