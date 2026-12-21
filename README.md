# @wassimsfrom/cypress-cucumber-ct

[![Build](https://img.shields.io/github/actions/workflow/status/ouassimbellout1/cypress-cucumber-ct/publish-packages.yml?branch=main&label=Build&logo=github)](https://github.com/ouassimbellout1/cypress-cucumber-ct/actions/workflows/publish-packages.yml)
[![npm version](https://img.shields.io/npm/v/@wassimsfrom/cypress-cucumber-ct.svg)](https://www.npmjs.com/package/@wassimsfrom/cypress-cucumber-ct)
[![npm downloads](https://img.shields.io/npm/dm/@wassimsfrom/cypress-cucumber-ct.svg)](https://www.npmjs.com/package/@wassimsfrom/cypress-cucumber-ct)
[![GitHub stars](https://img.shields.io/github/stars/ouassimbellout1/cypress-cucumber-ct?style=flat)](https://github.com/ouassimbellout1/cypress-cucumber-ct/stargazers)
[![GitHub license](https://img.shields.io/github/license/ouassimbellout1/cypress-cucumber-ct)](./LICENSE)

**Bring Cucumber BDD to Cypress Component Testing with Vite.**

Write and execute Gherkin `.feature` files in Cypress Component Testing projects using **React, Vue, Svelte, or Stencil**.

📦 [npm Package](https://www.npmjs.com/package/@wassimsfrom/cypress-cucumber-ct) |
💻 [GitHub Repository](https://github.com/ouassimbellout1/cypress-cucumber-ct) |
🐛 [Report an Issue](https://github.com/ouassimbellout1/cypress-cucumber-ct/issues)

---

## Overview

Cypress Component Testing allows developers to test UI components in isolation.

Cucumber enables Behavior-Driven Development (BDD), allowing test scenarios to be expressed in a human-readable format using Gherkin syntax.

**@wassimsfrom/cypress-cucumber-ct** integrates these approaches by enabling Cucumber `.feature` files to run within Cypress Component Testing projects powered by Vite.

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

The package includes framework-specific mounting adapters.

| Framework | Adapter |
|-----------|---------|
| React | `@wassimsfrom/cypress-cucumber-ct/react` |
| Vue | `@wassimsfrom/cypress-cucumber-ct/vue` |
| Svelte | `@wassimsfrom/cypress-cucumber-ct/svelte` |
| Stencil | `@wassimsfrom/cypress-cucumber-ct/stencil` |

Each framework has a dedicated example demonstrating integration with Cypress Component Testing.

> **Note:** Cypress currently labels its Svelte Component Testing support as alpha.

---

## 📦 Installation

Install the package as a development dependency:

```bash
npm install -D @wassimsfrom/cypress-cucumber-ct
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

Create or update your `cypress.config.ts` file:

```ts
import { defineConfig } from 'cypress';
import { defineConfig as defineConfigVite } from 'vite';

import {
  addCucumberPreprocessorPlugin,
  afterRunHandler,
} from '@badeball/cypress-cucumber-preprocessor';

import {
  createCucumberFeaturePlugin,
} from '@wassimsfrom/cypress-cucumber-ct';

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
          throw new Error(
            'Cucumber configuration was not initialized.'
          );
        }

        return defineConfigVite({
          plugins: [
            createCucumberFeaturePlugin(cucumberConfig),
          ],
        });
      },
    },

    specPattern: 'cypress/component/**/*.feature',
  },
});
```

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

For example, the included repository examples use component feature files under:

```text
cypress/components/features/**/*.feature
```

Use the pattern that matches your application.

---

## 🥒 Writing Tests with Cucumber

Cucumber scenarios are written using Gherkin syntax.

This makes test behavior easier to understand and discuss between developers, testers, and other project stakeholders.

### Example: Button Component

Create a file named:

`button.feature`

```gherkin
Feature: Button Component

  As a user
  I want to interact with a button
  So that I can verify its behavior

  Scenario: Button remains visible after clicking
    Given the button is mounted
    When I click the button
    Then the button should remain visible
```

### Step Definitions

Step definitions connect Gherkin scenarios to Cypress commands.

For example:

```ts
import {
  Given,
  When,
  Then,
} from '@badeball/cypress-cucumber-preprocessor';

Given('the button is mounted', () => {
  cy.mount('<button></button>');
});

When('I click the button', () => {
  cy.get('button').click();
});

Then('the button should remain visible', () => {
  cy.get('button').should('be.visible');
});
```

The HTML string mounting behavior shown above is provided through the package's framework-specific mounting adapters.

Each included framework example demonstrates this behavior.

---

## ⚛️ Framework Integration

The package provides dedicated adapters for integrating Cypress mounting with Cucumber component tests.

### React

Register the React mounting function in your Cypress component support file.

```ts
import { mount } from 'cypress/react';

import {
  registerReactMount,
} from '@wassimsfrom/cypress-cucumber-ct/react';

registerReactMount(mount);
```

The React adapter supports mounting HTML strings into the Cypress component root while continuing to delegate framework components to Cypress's React mounting function.

📖 [React Example](./examples/react/)

### Vue

The Vue adapter is available through:

```ts
import {
  registerVueMount,
} from '@wassimsfrom/cypress-cucumber-ct/vue';
```

It provides HTML string mounting support while preserving delegation to the Vue component mount function.

For complete registration and usage, refer to the example project.

📖 [Vue Example](./examples/vue/)

### Svelte

The Svelte adapter is available through:

```ts
import {
  regis***SvelteMount,
} from '@wassimsfro***ypress-cucumber-ct/svelte';
```
*** follows the same general mounti***approach used by the React and V***adapters.

For complete setup in***uctions, see the included exampl***
📖 [Svelte Example](./examples/***lte/)

> **Note:** Svelte Compon*** Testing support is currently la***ed alpha by Cypress.

### Stenci***The Stencil adapter is available***rough:

```ts
import '@wassimsfr***cypress-cucumber-ct/stencil';
``***The Stencil adapter mounts HTML ***ectly into the Cypress component***ot.

Stencil applications must r***ster their custom elements using***efineCustomElements()`.

Refer t***he example for the complete appl***tion setup and adapter initializ***on.

📖 [Stencil Example](./exam***s/stencil/)

---

## 💻 Examples***his repository contains sample p***ects demonstrating the integrati***with different component framewo***.

| Framework | Example |
|----***----|---------|
| React | [View ***ct Example](./examples/react/) |***Vue | [View Vue Example](./examp***/vue/) |
| Svelte | [View Svelte***ample](./examples/svelte/) |
| S***cil | [View Stencil Example](./e***ples/stencil/) |

Each example d***nstrates:

- Cypress Component T***ing configuration.
- Cucumber fe***re file integration.
- Framework***ecific mounting.
- Gherkin scena***s.
- Cypress assertions.

### Ru***ng Component Tests

After config***ng your project, open Cypress:

***bash
npx cypress open --componen***``

To execute component tests f*** the command line:

```bash
npx ***ress run --component
```

Make s*** the project dependencies and fr***work-specific Cypress configurat*** are installed before running th***ests.

---

## 🔧 API Reference
***# `createCucumberFeaturePlugin(c***ig)`

Creates a Vite plugin that***ocesses Cucumber `.feature` file***n a Cypress Component Testing en***onment.

**Import**

```ts
impor***
  createCucumberFeaturePlugin,
***rom '@wassimsfrom/cypress-cucumb***ct';
```

**Parameter**

```ts
c***ig: Cypress.PluginConfigOptions
***

The Cypress configuration obje***provided through `setupNodeEvent***

**Return type**

```ts
Plugin
***

Returns a standard Vite plugin*****Example**

```ts
createCucumbe***aturePlugin(cucumberConfig)
```
***# Framework Adapter Entry Points***he package exposes the following***amework-specific modules:

```te***@wassimsfrom/cypress-cucumber-ct***act
@wassimsfrom/cypress-cucumbe***t/vue
@wassimsfrom/cypress-cucum***-ct/svelte
@wassimsfrom/cypress-***umber-ct/stencil
```

Refer to t***included examples for framework-***cific configuration.

---

## 🎯***y Use This Package?

Cucumber al***s automated tests to be describe***n a readable, behavior-focused f***at.

Cypress Component Testing p***ides an environment for testing ***components independently.

This ***kage brings these approaches tog***er.

### Without Cucumber

A com***ent test is typically written di***tly in JavaScript or TypeScript ***ng Cypress commands.

### With C***mber

The expected component beh***or can be described using Gherki***
```gherkin
Scenario: Button int***ction
  Given the button is moun***
  When I click the button
  The***he button should remain visible
***

The step definitions implement***at behavior using Cypress.

This***proach can be useful when:

- Yo***team follows Behavior-Driven Dev***pment practices.
- You want read***e component test scenarios.
- De***opers and QA engineers collabora***on test specifications.
- You al***dy use Cucumber in your testing ***jects.
- You want to organize co***nent behavior using Gherkin feat*** files.

---

## 🔍 How Is This ***ferent from Cucumber E2E Testing***Cucumber is commonly used for en***o-end testing.

However, this pa***ge specifically targets **Cypres***omponent Testing**.

| Testing A*proach | Primary Focus |
|--------*---------|---------------|
| Cypre*s E2E + Cucumber | Complete applic*tion workflows |
| Cypress Compone*t Testing | Individual UI componen*s |
| Cypress Component Testing + *ucumber | Individual UI components*described using Gherkin |

The pac*age integrates Cucumber feature fi*e processing into the Vite-based C*press Component Testing workflow.
*It does not replace Cypress or the*Cucumber preprocessor.

Instead, i* provides integration between them*

---

## 🛠️ Troubleshooting

###*Feature Files Are Not Discovered

*erify that your `specPattern` matc*es the location of your `.feature`*files.

Example:

```ts
specPatter*: 'cypress/component/**/*.feature'*```

### Cucumber Configuration Wa* Not Initialized

If you encounter*

```text
Cucumber configuration w*s not initialized.
```

Verify tha* `setupNodeEvents` initializes the*Cucumber preprocessor before the V*te plugin attempts to access its c*nfiguration.

### Missing Peer Dep*ndencies

Ensure the required peer*dependencies are installed and com*atible with your package version.
*### Component Mounting Issues

Ver*fy that the correct framework adap*er has been registered.

For frame*ork-specific configuration, consul* the corresponding example project*

### Stencil Components Are Not R*gistered

Ensure the Stencil appli*ation calls `defineCustomElements(*` to register its custom elements.*
---

## 🤝 Contributing

Contribu*ions are welcome!

If you would li*e to improve the package:

1. Fork*the repository.
2. Create a branch*for your changes.
3. Implement and*test your changes.
4. Open a pull *equest describing your contributio*.

Suggestions, bug reports, docum*ntation improvements, and framewor*-related contributions are appreci*ted.

### Report an Issue

If you *ncounter a problem, please open a *itHub issue:

[GitHub Issues](https://github.com/ouassimbellout1/cypress-cucumber-ct/issues)

When repor*ing an issue, include:

- Cypress *inks

- 📦 [npm Package](https://www.npmjs.com/package/@wassimsfrom/cypress-cucumber-ct)
- 💻 [GitHub Repository](https://github.com/ouassimbellout1/cypress-cucumber-ct)
- 🐛 [Issues](https://github.com/ouassimbellout1/cypress-cucumber-ct)
- ⭐ [Star the Repository](https://github.com/ouassimbellout1/cypress-cucumber-ct)

---

## ⭐ Support the Project

If you find **@wassimsfrom/cypress-cucumber-ct** useful:

- ⭐ Star the repository on GitHub.
- 📦 Try the package in your Cypress Component Testing projects.
- 🐛 Report issues and suggest improvements.
- 🤝 Contribute to the project.
- 📢 Share it with other developers and QA engineers.

Your feedback helps improve the project and its documentation.

---

**Made for developers and QA engineers exploring Cucumber BDD with Cypress Component Testing.**