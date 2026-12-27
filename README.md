# @wassert/cypress-cucumber-ct

[![Build](https://img.shields.io/github/actions/workflow/status/ouassimbellout1/cypress-cucumber-ct/publish-packages.yml?branch=main&label=Build&logo=github)](https://github.com/ouassimbellout1/cypress-cucumber-ct/actions/workflows/publish-packages.yml)
[![npm version](https://img.shields.io/npm/v/@wassert/cypress-cucumber-ct.svg)](https://www.npmjs.com/package/@wassert/cypress-cucumber-ct)
[![npm downloads](https://img.shields.io/npm/dm/@wassert/cypress-cucumber-ct.svg)](https://www.npmjs.com/package/@wassert/cypress-cucumber-ct)
[![GitHub stars](https://img.shields.io/github/stars/ouassimbellout1/cypress-cucumber-ct?style=flat)](https://github.com/ouassimbellout1/cypress-cucumber-ct/stargazers)
[![GitHub license](https://img.shields.io/github/license/ouassimbellout1/cypress-cucumber-ct)](./LICENSE)

**An extensible mount command for Cypress Component Testing, with Cucumber integration for Vite projects.**

Write and execute Gherkin `.feature` files in Cypress Component Testing projects using **React, Vue, Svelte, or Stencil**.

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
- ✅ **Multiple Frameworks:** Includes mounting adapters for React, Vue, Svelte, and Stencil.
- ✅ **Cucumber Preprocessor Integration:** Uses `@badeball/cypress-cucumber-preprocessor`.
- ✅ **Component Testing:** Test UI components within the Cypress component-testing environment.

---

## 🧩 Supported Frameworks

React, Vue and Svelte use the shared `@wassert/cypress-cucumber-ct/mount`
entry with a renderer registered in the component support file. Stencil uses
`@wassert/cypress-cucumber-ct/stencil` for registered custom elements.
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

## ⚙️ Configuration

Configure Cypress to execute Cucumber `.feature` files using the Vite development server.

### Step 1: Configure Cypress

Start with the configuration for your framework. Each example registers the
Cucumber preprocessor in `setupNodeEvents` and passes its configuration to
`createCucumberFeaturePlugin` alongside the framework's Vite plugins.

[React configuration](./examples/react/cypress.config.ts) ·
[Vue configuration](./examples/vue/cypress.config.ts) ·
[Svelte configuration](./examples/svelte/cypress.config.ts) ·
[Stencil configuration](./examples/stencil/cypress.config.ts)

### How the Configuration Works

1. `setupNodeEvents` initializes the Cucumber preprocessor.
2. The Cypress configuration is made available to the Vite plugin.
3. `createCucumberFeaturePlugin` processes `.feature` files.
4. Esbuild participates in transforming the feature files.
5. The Cucumber preprocessor generates browser-compatible JavaScript.
6. Cypress executes the resulting component tests.

The `after:run` handler integrates with the Cucumber preprocessor's reporting lifecycle.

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
    support["cypress/support/component.ts"] -. configures .-> core["registerMount()<br/>src/mount.ts"]
    core -. registers .-> mount["cy.mount()"]
    core -. registers .-> html["cy.mountHtml()"]

    feature["button.feature"] --> step["Given step"]
    step --> mount
    step --> html
    mount -->|adapter supplied| adapter["Project adapter<br/>React · Vue · Svelte · custom"]
    mount -->|HTML mode, including Stencil| insert["Insert raw HTML"]
    html --> insert
    adapter --> root["Component DOM<br/>[data-cy-root]"]
    insert --> root
    page["component-index.html"] -. provides .-> root
```

In the Stencil example, the support file imports `/stencil`, which calls
`registerMount()` in HTML mode. It also calls `defineCustomElements()` so the
browser can render `<button-component>` when the step inserts its tag.

### Configure an adapter

In `cypress/support/component.ts`, register the renderer for your project. The
adapter receives every argument, including strings, and Cypress yields its result.
Declare the command with the adapter's signature to preserve its overloads,
options and return type in your tests.

```ts
import { mount } from 'cypress/vue';
import { registerMount } from '@wassert/cypress-cucumber-ct/mount';

registerMount(mount);

declare global {
  namespace Cypress {
    interface Chainable {
      mount: typeof mount;
    }
  }
}
```

Use `cy.mountHtml('<button>Save</button>')` for raw markup. It yields the Cypress
component root. When switching from a live framework component to raw HTML in
the same test, unmount the component with its renderer first so it can clean up.
For an HTML-only project, call `registerMount()` and declare
`mount: Cypress.Chainable['mountHtml']` in the project's Chainable interface.
Register custom elements before inserting their tags.

The existing `/react`, `/vue` and `/svelte` helpers continue to treat strings
as raw HTML. When migrating to `/mount` with an adapter, change those HTML calls
to `cy.mountHtml()`. The `/stencil` entry registers HTML mounting on import.

### Examples

| Project | Mount behavior |
| --- | --- |
| [React](./examples/react/) | A custom adapter enables strict mode and delegates to Cypress React. |
| [Vue](./examples/vue/) | The native adapter receives component props and yields a wrapper. |
| [Svelte](./examples/svelte/) | The native adapter renders a component with an initial count. |
| [Stencil](./examples/stencil/) | A registered custom element renders its button in a shadow root. |

Run `npm run test:ct` inside an example after installing its dependencies.
Other frameworks can supply a mounting function and a compatible Vite component
test setup. Angular integration has not been verified.

## Repository commands

Run `npm install`, `npm run typecheck` and `npm run build` from the repository
root to install dependencies, check the package types and compile the package.
From an example directory, run `npm install --install-links` and `npm run test:ct`.
The test script builds the example before starting Cypress in Chrome.

Run `npm run clean` from the root to delete installed dependencies and build
outputs in the repository and its examples. It also removes ignored coverage
and Cypress artifacts, the Stencil cache and loader, TypeScript build info,
npm debug logs and local package archives. Reinstall dependencies before the
next build.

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
