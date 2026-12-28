# Public API

## Core entry

Import from `@wassert/cypress-cucumber-ct` or `@wassert/cypress-cucumber-ct/mount` in a Cypress component support file.

```ts
configureMount(config?: MountConfig): void;
registerMountAdapter<Args extends unknown[], Result>(adapter: MountAdapter<Args, Result>): void;
getActiveMountAdapter(): MountAdapter;
registerMount<Args extends unknown[], Result>(adapter: (...args: Args) => Result): void;
registerMount(): void;
```

The `MountConfig.framework` property accepts `auto` (the default), `html`, or any registered adapter name.

| Selection | Result |
| --- | --- |
| `auto`, no adapter registered | HTML fallback |
| `auto`, one adapter registered | That adapter |
| `auto`, multiple adapters registered | Error naming the registered adapters |
| `html` | Built-in HTML renderer |
| Registered name | The requested renderer |
| Unregistered name | Error with available names |

Resolution occurs when `getActiveMountAdapter()` is called or when `cy.mount()` executes. Setup can configure a name before registering it. Duplicate and invalid names are rejected. `auto` and `html` are reserved. The returned adapter exposes the currently selected name; the generic argument and return types are erased at the dynamic registry boundary.

`registerMount(renderer)` explicitly selects an unnamed legacy renderer and forwards its complete argument tuple, return value and Cypress command context. `registerMount()` selects HTML. Calling `configureMount()` restores auto selection.

## Commands

`cy.mount(component, options)` is dispatched to the selected adapter. The native renderer determines the accepted arguments and yielded subject. Its full native signature can be declared in a project's `Cypress.Chainable` interface when using the generic Core registration API.

`cy.mountHtml(html: string)` inserts trusted test markup into the unique `[data-cy-root]` element, replaces the previous content and yields `Cypress.Chainable<JQuery<HTMLElement>>`. It is available independently of the selected adapter.

## Specialized entries

| Entry | Registration API |
| --- | --- |
| `/react` | `registerReactAdapter(mount)` |
| `/vue` | `registerVueAdapter(mount)` |
| `/svelte` | `registerSvelteAdapter(mount)` |
| `/angular` | `registerAngularAdapter(mount)` |
| `/stencil` | Import side effect registering `stencil` |

Supply the corresponding official renderer from `cypress/react`, `cypress/vue`, `cypress/svelte` or `cypress/angular`. Those native renderer signatures determine options and results. In Stencil projects, call the generated project's custom-element registration function before mounting markup.

`registerReactMount`, `registerVueMount`, and `registerSvelteMount` remain available as deprecated compatibility functions. They explicitly select the registered renderer and route string arguments to HTML.

## Cucumber entry

```ts
import { createCucumberFeaturePlugin } from '@wassert/cypress-cucumber-ct/cucumber';
```

`createCucumberFeaturePlugin(config: Cypress.PluginConfigOptions): Plugin` returns a Vite plugin. In `setupNodeEvents`, initialize `addCucumberPreprocessorPlugin` before passing the resulting configuration to the feature plugin. The existing root import remains supported. Angular uses the official Webpack devServer with Badeball's Webpack loader, as shown in the Angular example.
