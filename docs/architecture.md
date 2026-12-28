# Universal Mount architecture

The package has two entry paths with distinct lifecycles. Node loads the Cucumber feature plugin during Cypress devServer setup. The browser loads the Mount Core during Cypress component support initialization.

```mermaid
flowchart LR
  Config["Cypress setupNodeEvents"] --> Plugin["Cucumber/Vite feature plugin"]
  Plugin --> Bundler["Badeball + esbuild + Vite"]
  Support["Component support file"] --> Registry["Mount registry / configuration"]
  Bundler --> Spec["Gherkin steps"]
  Spec --> Command["cy.mount"]
  Command --> Resolver["Framework resolver"]
  Registry --> Resolver
  Resolver --> Adapter["Registered renderer or native HTML"]
  Adapter --> DOM["Cypress component root"]
```

## Core modules

| Module | Responsibility |
| --- | --- |
| `mount-command` | Install `mount` and `mountHtml` once per Cypress command context |
| `mount-engine` | Hold selection and dispatch arguments and results |
| `mount-config` | Validate configuration |
| `mount-registry` / `mount-resolver` | Register named renderers and resolve selection |
| `html-mount` | Render trusted HTML fixtures and clear owned content |
| `mount-types` | Public adapter and configuration contract |
| `errors` | Configuration error messages |

The installation marker lives on `Cypress.Commands` using `Symbol.for`, so independent ESM and CommonJS bundles share one registry within the same Cypress runner. The support file initializes each spec. The registry persists between tests of that spec and is initialized again when Cypress loads a new spec or reruns it. Cypress run mode, experimental single-tab run mode and open-mode reruns have been tested.

Only the selected renderer gets the component and options. The Core uses explicit registration and configuration to select it. Cypress queues commands, so a configuration change between two queued mounts belongs inside `cy.then()`.

The Core clears its own HTML DOM before the next test and before handing control to a framework adapter. Framework renderers own their mounts and teardown. A custom renderer may register a Cypress test lifecycle listener to dispose resources. When changing from a mounted framework to another renderer within one test, use the original renderer's teardown mechanism first.

## Package boundaries

- The package root exposes both Node-side Cucumber utilities and mount APIs. Its browser condition resolves directly to the mount entry.
- `/mount` exposes the framework-free Core.
- `/cucumber` is a Node entry for `createCucumberFeaturePlugin`.
- `/react`, `/vue`, `/svelte`, `/angular`, and `/stencil` expose the individual adapters. The Stencil entry registers its adapter when imported.

The build emits ESM JavaScript with `.d.ts` declarations and CommonJS bundles with `.d.cts` declarations. The conditional exports associate each format with the corresponding types.

The Core imports no framework runtime. Native renderers are supplied by the consumer, and the specialized entry points import their types only.

## Cucumber and dev servers

`createCucumberFeaturePlugin(config)` transforms `.feature` files in Vite through the Badeball esbuild plugin. It gives Vite the esbuild source map, preserves runtime and single-file-component imports for Vite, and routes the source-map lookup made by Badeball through Vite's import transformation. Regular Vite source files continue through their usual plugins.

The application chooses its own `component.devServer` configuration. Angular uses Cypress's official Angular Webpack devServer and Badeball's Webpack loader, as demonstrated by the Angular example. The mount resolver selects a browser renderer independently of devServer configuration.
