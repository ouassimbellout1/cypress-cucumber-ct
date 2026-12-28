# @wassert/cypress-cucumber-ct

[![Build](https://img.shields.io/github/actions/workflow/status/ouassimbellout1/cypress-cucumber-ct/publish-packages.yml?branch=main&label=Build&logo=github)](https://github.com/ouassimbellout1/cypress-cucumber-ct/actions/workflows/publish-packages.yml)
[![npm version](https://img.shields.io/npm/v/@wassert/cypress-cucumber-ct.svg)](https://www.npmjs.com/package/@wassert/cypress-cucumber-ct)
[![npm downloads](https://img.shields.io/npm/dm/@wassert/cypress-cucumber-ct.svg)](https://www.npmjs.com/package/@wassert/cypress-cucumber-ct)
[![GitHub stars](https://img.shields.io/github/stars/ouassimbellout1/cypress-cucumber-ct?style=flat)](https://github.com/ouassimbellout1/cypress-cucumber-ct/stargazers)
[![GitHub license](https://img.shields.io/github/license/ouassimbellout1/cypress-cucumber-ct)](./LICENSE)

**An extensible mount command for Cypress Component Testing, with Cucumber integration for Vite projects.**

Write and execute Gherkin `.feature` files in Cypress Component Testing projects using **HTML, React, Vue, Svelte, Stencil, Angular (Webpack), or a custom renderer**.

📦 [npm Package](https://www.npmjs.com/package/@wassert/cypress-cucumber-ct) |
💻 [GitHub Repository](https://github.com/ouassimbellout1/cypress-cucumber-ct) |
🐛 [Report an Issue](https://github.com/ouassimbellout1/cypress-cucumber-ct/issues)

---

## Overview

Cypress Component Testing allows developers to test UI components in isolation.

Cucumber enables Behavior-Driven Development (BDD), allowing test scenarios to be expressed in a human-readable format using Gherkin syntax.

**@wassert/cypress-cucumber-ct** integrates these approaches by enabling Cucumber `.feature` files to run within Cypress Component Testing projects powered by Vite.

The package provides a Vite plugin that:

- Recognizes `.feature` files.
- Processes them using Esbuild.
- Integrates with `@badeball/cypress-cucumber-preprocessor`.
- Generates browser-compatible JavaScript.
- Preserves standard Vite transformations for other files.

This enables developers to describe component behavior using **Given, When, and Then** scenarios while leveraging Cypress Component Testing.

---

## ✨ Features

- ✅ **Cucumber Integration:** Execute Gherkin `.feature` files in Cypress Component Testing.
- ✅ **BDD Support:** Describe component behavior using Given, When, and Then.
- ✅ **Vite Integration:** Process feature files through a Vite plugin.
- ✅ **Esbuild Transformation:** Transform Cucumber feature files for browser execution.
- ✅ **TypeScript Support:** Configure the integration using TypeScript.
- ✅ **Multiple Frameworks:** Includes mounting adapters for React, Vue, Svelte, Stencil, and Angular, plus a public custom adapter registry.
- ✅ **Cucumber Preprocessor Integration:** Uses `@badeball/cypress-cucumber-preprocessor`.
- ✅ **Component Testing:** Test UI components within the Cypress component-testing environment.

---

## 🧩 Supported Frameworks

React, Vue, Svelte and Angular register their native Cypress renderers through the
framework-specific helpers. Stencil registers its named HTML adapter on import
from `@wassert/cypress-cucumber-ct/stencil`. Svelte Component Testing is alpha
in Cypress 16. With Cypress 16.6.0 and Svelte 5.63.0, the example passes
but emits `lifecycle_double_unmount` on consecutive tests: the Cypress Svelte
renderer calls its own cleanup before the test and before the next mount.
Angular is validated with Cypress 16.6.0, Angular 21.2.28, Angular DevKit 21.2.34, and Webpack 5.112.0. The official Angular devServer uses Webpack with Badeball's Webpack loader. [Angular example](./examples/angular/) · [Cypress Angular documentation](https://docs.cypress.io/app/component-testing/angular/overview).

See [mount registration and compatibility](#register-the-mount-command).

---

## 📦 Installation

Install the package as a development dependency:

```bash
npm install -D @wassert/cypress-cucumber-ct
```

### Peer Dependencies

The package expects the following peer dependencies to be installed:

- `@badeball/cypress-cucumber-preprocessor`
- `cypress`
- `esbuild`
- `vite`

If they are not already installed, add them to your project:

```bash
npm install -D cypress vite esbuild @badeball/cypress-cucumber-preprocessor
```

Make sure the installed versions satisfy the peer dependency requirements declared by the package.

---

## Standalone Cypress projects

Your Cypress Component Testing and Cucumber suite can be maintained in a
separate QA repository that consumes a component library as an ordinary
package dependency. Each repository can have its own `package.json`, lockfile,
release cycle and CI pipeline.

```text
workspace/
├── design-system/     # Component library or application components
└── cypress-tests/     # Cypress configuration, Gherkin and Step Definitions
```

Install `@wassert/cypress-cucumber-ct`, Cypress, the preprocessor and your
framework's dependencies in `cypress-tests`. Then install a published library,
a specific library version, a local component package or an npm archive. Your
Step Definitions import the library's public components and mount them with
`cy.mount()` through the registered framework adapter.

For example, a dedicated React test project can import `Button` from
`@company/design-system` and mount it using `registerReactAdapter(mount)` from
`@wassert/cypress-cucumber-ct/react`. The test project owns the compatible
Cypress devServer configuration and can validate different releases of the
same design system independently.

See the [standalone Cypress project setup](./docs/standalone-project.md) for the
complete installation, configuration, component imports and Gherkin example.

---

## ⚙️ Configuration

Configure Cypress to execute Cucumber `.feature` files using the Vite development server.

### Step 1: Configure Cypress

Start with the configuration for your framework. The Vite examples register the
Cucumber preprocessor in `setupNodeEvents` and pass its configuration to
`createCucumberFeaturePlugin` alongside their Vite plugins. Angular uses its
official Webpack devServer with the Badeball Webpack loader.

The Cucumber plugin has a dedicated Node entry point for Cypress/Vite configuration:

```ts
import { createCucumberFeaturePlugin } from '@wassert/cypress-cucumber-ct/cucumber';
```

The existing root import remains supported in both ESM and CommonJS. The
Cucumber entry contains the feature transformer, and the browser mount entry
contains the Universal Mount Core.

[HTML configuration and reports](./tests/integration/html/cypress.config.ts) ·
[React configuration](./examples/react/cypress.config.ts) ·
[Vue configuration](./examples/vue/cypress.config.ts) ·
[Svelte configuration](./examples/svelte/cypress.config.ts) ·
[Stencil configuration](./examples/stencil/cypress.config.ts) ·
[Angular configuration](./examples/angular/cypress.config.ts) ·
[Custom configuration](./examples/custom/cypress.config.ts)

### How the Configuration Works

1. `setupNodeEvents` initializes the Cucumber preprocessor.
2. The Cypress configuration is made available to the Vite plugin.
3. `createCucumberFeaturePlugin` processes `.feature` files.
4. Esbuild participates in transforming the feature files.
5. The Cucumber preprocessor generates browser-compatible JavaScript.
6. Cypress executes the resulting component tests.

The `after:run` handler integrates with the Cucumber preprocessor's reporting lifecycle.
The feature transformer returns esbuild's source map to Vite. In the dev server,
requests by Badeball for a feature's source are routed through Vite's import
transformation, which lets the Cucumber reports locate the original Step
Definitions. React, Vue and Svelte runtime imports and `.vue`/`.svelte` component
imports are preserved for Vite's dependency resolution and framework plugins.

The HTML fixture enables Cucumber JSON and NDJSON reports in its `dist/` folder.
`npm run test:ct:html` also verifies the scenario results and the source-file,
line and column references for the step definitions. Vite may report missing
source content for third-party dependency maps; the original application step
locations are verified by the report test.

> **Important:** The Vite plugin handles `.feature` files only. Other Vite transformations continue to run normally.

### Step 2: Configure Feature File Discovery

The example configuration uses:

```ts
specPattern: 'cypress/component/**/*.feature'
```

You can customize this pattern to match your project's directory structure.

The included examples place their feature files under:

```text
cypress/component/**/*.feature
```

Use the pattern that matches your application.

---

## 🥒 Writing Tests with Cucumber

Cucumber scenarios are written using Gherkin syntax.

This makes test behavior easier to understand and discuss between developers, testers, and other project stakeholders.

### Example: Button Component

The Vue example mounts `Button.vue` with an initial count of four. Its
[button.feature](./examples/vue/cypress/component/button.feature) contains:

```gherkin
Feature: Button component
  Scenario: Clicking the button increments the count
    Given the button is mounted
    When I click the button
    Then the count is 5
```

### Step Definitions

The matching [step definitions](./examples/vue/cypress/support/step_definitions/button.steps.ts)
use the example's `@components` alias:

```ts
import { Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import Button from '@components/Button.vue';

Given('the button is mounted', () => {
  cy.mount(Button, { props: { initial: 4 } }).its('wrapper').should('exist');
});
When('I click the button', () => cy.get('button').click());
Then('the count is {int}', (count: number) => cy.get('button').should('have.text', String(count)));
```

Register the mount command in the component support file before running this scenario.

---

## Register the mount command

### Mount architecture

The component support file selects a renderer once. Dotted arrows show setup;
solid arrows follow a Cucumber step as it mounts a component in the browser.

```mermaid
flowchart LR
    support["cypress/support/component.ts"] -. configures .-> core["Mount registry<br/>src/mount.ts"]
    core -. registers .-> mount["cy.mount()"]
    core -. registers .-> html["cy.mountHtml()"]

    feature["button.feature"] --> step["Given step"]
    step --> mount
    step --> html
    mount -->|named adapter| adapter["Project adapter<br/>React · Vue · Svelte · Stencil · Angular · custom"]
    mount -->|HTML fallback| insert["Insert raw HTML"]
    adapter -->|Stencil| insert
    html --> insert
    adapter --> root["Component DOM<br/>[data-cy-root]"]
    insert --> root
    page["component-index.html"] -. provides .-> root
```

In the Stencil example, the support file imports `/stencil`, which registers
the named `stencil` adapter. It also calls `defineCustomElements()` so the
browser can render `<button-component>` when the step inserts its tag.

### Universal Mount Core

Use the public Core API from the package root or `/mount` in the Cypress component support file. The package's browser export contains the Core, while its Node export also exposes `createCucumberFeaturePlugin`.

```ts
import { configureMount, getActiveMountAdapter } from '@wassert/cypress-cucumber-ct';

configureMount({ framework: 'auto' });

// For an HTML-only project, declare the command as follows.
declare global {
  namespace Cypress {
    interface Chainable {
      mount: Cypress.Chainable['mountHtml'];
    }
  }
}

// getActiveMountAdapter().name is 'html' when no renderer is registered.
```

`registerMountAdapter({ name, mount })` registers a named renderer. Its complete
argument tuple and result are forwarded unchanged. Automatic selection uses the
only registered renderer, or HTML when the registry is empty. With multiple
renderers, use `configureMount({ framework: 'name' })`. Names must be unique;
`auto` and `html` are reserved. Resolution occurs at mount time or when calling
`getActiveMountAdapter()`, so registration and configuration can happen in either
order in the support file. The existing `registerMount(renderer)` API selects
its renderer explicitly. Calling `configureMount()` returns to automatic mode.

### Framework resolution and isolation

| Configuration | Registered adapters | Result |
| --- | --- | --- |
| `auto` (default) | None | Native HTML |
| `auto` | One | That adapter |
| `auto` | Multiple | Configuration error listing names in alphabetical order |
| `html` | Any | Native HTML |
| A registered name | Any | The selected adapter |
| An unregistered name | Any | Configuration error with the registered names |

The same resolution applies to `getActiveMountAdapter()` and `cy.mount()`.
`cy.mountHtml()` bypasses adapter selection and remains usable in every mode.
Framework selection controls the renderer in the browser. Configure Cypress's
`component.devServer` and its bundler separately according to the framework.

The registry and configuration belong to the Cypress command context for each
spec. The support file should register adapters once per spec. Configuration
persists between tests in that spec and is initialized again on a new spec or
rerun. Cypress runs the mount command from its queue, so when switching
configuration between queued commands within a test, call `configureMount()`
inside `cy.then()`. Invalid configuration and duplicate registration leave the
previous valid selection and registration intact.

HTML mounts replace the contents of `[data-cy-root]`, yield that root and clear
owned HTML before the next test or when delegating to a framework renderer.
HTML strings are trusted test fixtures. Framework adapters own their teardown.
Within a test, unmount a framework component with its renderer before replacing
it with HTML or switching to another framework renderer. Declare `cy.mount`
with the actual renderer signature in the support file to preserve its types.

### Configure an adapter

In `cypress/support/component.ts`, register the renderer for your project:

```ts
import { mount } from 'cypress/vue';
import { registerVueAdapter } from '@wassert/cypress-cucumber-ct/vue';

registerVueAdapter(mount);
```

| Framework | Registration |
| --- | --- |
| React | `registerReactAdapter(mount)` from `/react` with `mount` from `cypress/react` |
| Vue | `registerVueAdapter(mount)` from `/vue` with `mount` from `cypress/vue` |
| Svelte | `registerSvelteAdapter(mount)` from `/svelte` with `mount` from `cypress/svelte` |
| Stencil | Import `/stencil` and call the project's `defineCustomElements()` |
| Angular | `registerAngularAdapter(mount)` from `/angular` with `mount` from `cypress/angular` |

The new helpers register their named adapter in automatic mode by default and
preserve the renderer's arguments and result, including React text strings and Angular template strings.
Use `cy.mountHtml('<button>Save</button>')` for raw markup. The legacy helpers
`registerReactMount`, `registerVueMount` and `registerSvelteMount` are deprecated.
They register and explicitly select their named adapter and continue to route
string arguments to HTML. Register each adapter name once per context.

The specialized entries provide Cypress command overloads for common component
mounts, including Vue component constructors and functional components. Because the legacy and native
React APIs accept strings with different results, the shared overloads retain
the legacy HTML-string type. For full native overloads (including Vue's complete
set of generic signatures), or an application-specific command signature, use
the generic Core entry and declare the command with the renderer's type:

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

For this custom declaration, the Core entry avoids the specialized entry's
existing global overloads. Existing `registerMount(renderer)` and
`registerMount()` calls remain supported. For HTML-only projects, declare
`mount: Cypress.Chainable['mountHtml']` in the project's Chainable interface.
Register custom elements before inserting their tags.

### Custom adapters

The `MountAdapter<Args, Result>` contract accepts the renderer's argument tuple
and return type. Register a custom renderer in your component support file,
select its name with `configureMount({ framework: 'name' })`, or leave the Core
in automatic mode when only one adapter is registered. The renderer handles
its own mounting, disposal of resources, and cleanup between Cypress tests.

The [custom counter example](./examples/custom/) implements a typed component
factory and options, returns the mounted button and a disposal function, and
removes both the button and its event listener on remount and before the next
test. It is tested with Cucumber in a bare Vite component test project. The
adapter source is [counter-adapter.ts](./examples/custom/cypress/support/counter-adapter.ts).

### Examples

| Project | Mount behavior |
| --- | --- |
| [React](./examples/react/) | The named adapter enables strict mode and delegates to Cypress React. |
| [Vue](./examples/vue/) | The native adapter receives component props and yields a wrapper. |
| [Svelte](./examples/svelte/) | The native adapter renders a component with an initial count. |
| [Stencil](./examples/stencil/) | The named Stencil adapter inserts a registered custom element with a shadow root. |
| [Angular](./examples/angular/) | The native Angular renderer uses inputs, providers, fixtures and template strings with Webpack. |
| [Custom](./examples/custom/) | A native DOM renderer demonstrates custom options and disposal. |

Run `npm run test:ct` inside a framework example after installing its dependencies.
The custom example uses the repository dependencies and runs from the repository
root with `npm run test:ct:custom`. Other frameworks can supply a mounting
function and a compatible Cypress component test setup.

## Documentation

- [Architecture](./docs/architecture.md)
- [Public API](./docs/api.md)
- [Adapter contract and examples](./docs/adapters.md)
- [Migration guide](./docs/migration.md)
- [Standalone Cypress test projects](./docs/standalone-project.md)
- [Changelog](./CHANGELOG.md)
- [Validation report](./docs/validation.md)

## Repository commands

Run `npm install`, `npm run typecheck` and `npm run build` from the repository
root to install dependencies, check the package types and compile the package. Run `npm run test:unit` for
Core and Cucumber plugin unit tests and `npm run test:ct:html` for browser
integration of HTML, hybrid resolution, configuration errors, spec isolation,
and Cucumber scenarios and reports in Chrome. Run `npm run test:ct:custom`
for the custom adapter lifecycle example. `npm run test:package` creates the
local npm tarball and installs it in a temporary framework-free consumer to
verify the published ESM, CommonJS, and browser declaration and runtime entry
points. The consumer uses TypeScript 5.9.3 and the locked peer versions. The
archive remains in the repository root.

To repeat the isolation check with one browser tab:

```sh
npx cypress run --component --project tests/integration/html --browser chrome --config experimentalSingleTabRunMode=true
```

With Cypress 16.6, the same specs can be tested in open mode using `tap`.
After building the package, start a headless open session in one terminal:

```sh
npx cypress open --headless --component --project tests/integration/html --browser chrome
```

In another terminal, use `npx cypress tap sessions` to identify that session,
then run `npx cypress tap run cypress/component/hybrid.cy.ts --session <pid>` and
wait for `npx cypress tap status --session <pid>` to report `passed`. Run
`cypress/component/mount.cy.ts` next and rerun the hybrid spec twice to check
spec navigation and reloading. Stop the open session when finished.
From an example directory, run `npm install --install-links` and `npm run test:ct`.
The Vite and Stencil example scripts build their components before starting
Cypress in Chrome. The Angular example uses its Webpack devServer to compile
the components and feature files. Follow each example's installation instructions.

Run `npm run clean` from the root to delete installed dependencies and build
outputs in the repository and its examples. It also removes ignored coverage
and Cypress artifacts, the Stencil cache and loader, Angular cache and output, TypeScript build info,
npm debug logs and local package archives. Reinstall dependencies before the
next build.

The GitHub Actions workflow runs these validations on pushes and pull requests.
A maintainer can explicitly request npm publication by dispatching the workflow
on `main` with `publish` enabled. The maintainer chooses the package version
before publishing.

## 🛠️ Troubleshooting

If an IDE terminal exports `ELECTRON_RUN_AS_NODE=1` and Cypress fails to load
Electron, run `env -u ELECTRON_RUN_AS_NODE npm run test:ct` from the example
directory on Linux or macOS.

If Cypress cannot discover a feature, check that its path matches
`component.specPattern`. Initialize the Cucumber preprocessor in
`setupNodeEvents` before creating the Vite plugin. Install the peer dependency
versions listed in `package.json`.

For mounting errors, check the component support file in the matching example.
Stencil requires `defineCustomElements()` before mounting a component tag.

## Contributing

To report an issue, include your Cypress version, framework, configuration and
steps to reproduce. Pull requests with a component test are welcome.

[Report an issue](https://github.com/ouassimbellout1/cypress-cucumber-ct/issues)

## ⭐ Support the Project

If you find **@wassert/cypress-cucumber-ct** useful:

- ⭐ Star the repository on GitHub.
- 📦 Try the package in your Cypress Component Testing projects.
- 🐛 Report issues and suggest improvements.
- 🤝 Contribute to the project.
- 📢 Share it with other developers and QA engineers.

Your feedback helps improve the project and its documentation.

---

**Made for developers and QA engineers exploring Cucumber BDD with Cypress Component Testing.**
