# Migration to Universal Mount

Existing projects can continue using `createCucumberFeaturePlugin` from the package root and their existing `registerMount` or framework-specific legacy helpers. The `/stencil` side-effect import remains supported.

## Recommended setup

For React, Vue, Svelte and Angular, use the framework-specific registration helper with the official Cypress renderer:

```ts
import { mount } from 'cypress/react';
import { registerReactAdapter } from '@wassert/cypress-cucumber-ct/react';

registerReactAdapter(mount);
```

With one registered adapter, the Core selects it automatically. If multiple renderers are registered, specify `configureMount({ framework: 'react' })`. Register each name once in the component support file. Duplicate names are configuration errors. Native HTML remains accessible through `cy.mountHtml` in every mode.

## Strings and typing

The legacy specialized helpers `registerReactMount`, `registerVueMount` and `registerSvelteMount` route string inputs to HTML. The new `register*Adapter` helpers forward strings and all other arguments to the native renderer. Migrate raw markup calls to `cy.mountHtml(markup)`. React text strings and Angular template strings can be passed to their native adapters.

For projects with a custom mount declaration, use the Core entry and register a named renderer while retaining the project's declaration:

```ts
import { mount } from 'cypress/vue';
import { registerMountAdapter } from '@wassert/cypress-cucumber-ct/mount';

registerMountAdapter({ name: 'vue', mount });

declare global {
  namespace Cypress {
    interface Chainable {
      mount: typeof mount;
    }
  }
}
```

This preserves all the renderer's native overloads. The specialized entries retain their existing Cypress global overloads for backwards compatibility and can conflict with a separate global `mount` property declaration. For React string inputs the specialized overloads retain the legacy HTML-string return type; use the generic registration example for the exact native React type. The Angular adapter provides generic component and fixture types.

## Cucumber configuration

Existing Vite projects can retain their `createCucumberFeaturePlugin(config)` call. The dedicated `/cucumber` entry is also available in Node. Initialize Badeball in `setupNodeEvents` before the Vite plugin uses its configuration. The plugin forwards source maps to Vite, enabling step definition locations in Cucumber reports. Angular projects use the official Webpack devServer and the Badeball Webpack loader.

The package version is unchanged during this refactor. Review the changelog and test the package against your project's framework and Cypress versions before preparing a release.
