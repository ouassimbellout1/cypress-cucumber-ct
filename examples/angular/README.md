# Angular example

The Universal Mount Angular adapter delegates to the official `cypress/angular`
renderer. Cypress 16.6.0 supports Angular Component Testing with Webpack. This
example uses the official Angular Webpack devServer and Badeball's Webpack
loader to compile `.feature` files. See the [Cypress Angular configuration](https://docs.cypress.io/app/component-testing/angular/overview).

## Verified versions

| Dependency | Version |
| --- | --- |
| Cypress | 16.6.0 |
| Angular | 21.2.28 |
| Angular DevKit | 21.2.34 |
| TypeScript | 5.9.3 |
| Webpack | 5.112.0 |
| Badeball | 28.0.1 |

The Angular DevKit requires TypeScript 5.9. The example isolates these build
dependencies in its own package, while the repository's Core retains its
existing TypeScript version. Angular uses the zoneless Cypress harness.

## Run the example

With Chrome installed, run these commands from this directory. The installation
at the repository root provides the Cypress binary and builds the local package.

```sh
npm --prefix ../.. install
npm --prefix ../.. run build
npm install --install-links --ignore-scripts
npm run test:ct
```

The [Cypress configuration](./cypress.config.ts) uses the official Angular
`framework: 'angular'`, `bundler: 'webpack'` settings and a Webpack rule for
`@badeball/cypress-cucumber-preprocessor/webpack`. The generated Angular CT
TypeScript configuration must include files loaded by the feature loader;
`tsconfig.json` lists the step definition file in `files` for this reason.

The [support file](./cypress/support/component.ts) selects the named adapter
through the Universal Mount registry. It does not need a separate custom mount
command.

```ts
import { mount } from 'cypress/angular';
import { registerAngularAdapter } from '@wassert/cypress-cucumber-ct/angular';

registerAngularAdapter(mount);
```

The [scenarios](./cypress/component/button.feature) verify Angular signals,
component inputs, providers, mount fixture results, rendering an Angular
component from a template string, and the cleanup between tests.

To generate Cucumber reports in the ignored `dist` directory:

```sh
npm run test:ct -- --expose messagesEnabled=true,messagesOutput=dist/cucumber-messages.ndjson,jsonEnabled=true,jsonOutput=dist/cucumber-report.json
```

The example's Webpack configuration handles feature compilation. The package's
`createCucumberFeaturePlugin` handles Vite projects. Cypress's official Angular
CT integration currently requires Webpack.
