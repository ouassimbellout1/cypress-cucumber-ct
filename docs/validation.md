# Validation report — Universal Mount 0.2.0 (pending release)

Validation was performed with the locally installed Cypress 16.6.0, Chrome 159 (headless), Node 26.15.0, TypeScript 7.1.2, Vite 8.4.5, esbuild 0.28.2 and Badeball 28.0.1. TypeScript 5.9.3 was also used for the isolated Angular example and the package consumer.

## Results

| Check | Result |
| --- | --- |
| Root package and example typechecks | Passed |
| ESM/CommonJS build and 20 unit tests | 20 passed |
| HTML hybrid resolution and Cucumber integration | 12 passed |
| Custom renderer Cucumber scenarios | 3 passed |
| React Cucumber scenarios | 4 passed |
| Vue Cucumber scenarios | 2 passed |
| Svelte Cucumber scenarios | 2 passed |
| Stencil Cucumber scenarios | 2 passed |
| Angular Cucumber scenarios | 3 passed |
| Cypress run with experimental single-tab isolation | 12 passed on repeat |
| Cypress open headless via tap, spec navigation and reruns | 26 passed across five executions |
| Cucumber JSON/NDJSON reports for HTML and all examples | 18 scenarios and 34 mapped step definitions checked |
| npm pack and isolated package installation | Package contents, runtime entries and types verified |

That is 20 unit tests and 28 browser scenarios/tests, with additional repeat executions in single-tab run mode and open mode. The framework examples were reinstalled from their lockfiles with `--install-links`, then compiled and tested against the packaged local dependency.

The isolated consumer installs the actual tarball without any of the framework runtimes. It checks the ESM and CommonJS entry points, the shared mount registry, and the browser bundle. Its TypeScript 5.9.3 tests verify Node16 ESM/CommonJS resolution and the browser condition under Bundler resolution. The package ships `.d.ts` and `.d.cts` files associated with their conditional exports.

## Reproduce

From the repository root:

```sh
npm run typecheck
npm run test:unit
npm run test:package
npm run test:ct:html
npm run test:ct:custom
```

Each framework example has its own installation and test commands in its README. The GitHub Actions validation job executes the same unit, consumer and Cypress suites, including the single-tab isolation check and report source locations. The workflow is prepared locally; it has not been executed on a GitHub-hosted runner in this session.

## Limitations

- React, Vue, Svelte and Angular's example steps all mount `<button-component></button-component>`. Each framework renders its own Custom Element; the adapters route that markup through the HTML renderer. Stencil uses its generated Custom Element directly.
- Angular is verified with Angular Elements 21.2.28, Angular DevKit 21.2.34 and Webpack 5.112.0 using the official Angular Cypress devServer and Badeball's Webpack loader. Cypress's official Angular Component Testing configuration uses Webpack.
- Svelte's official Cypress integration remains alpha. The example compiles its component as a Custom Element and its scenarios pass.
- Vite may warn about missing original source content in source maps shipped by third-party dependencies. The Cucumber reports were checked for the original application step files and exact lines.
- Native renderer overloads can depend on the selected framework. Projects needing the exact renderer signature declare `cy.mount` in their support file through the generic Core API. Framework disposal is governed by the adapter when changing renderers inside a test.
- The package version is prepared as 0.2.0. After validation, a push to `main` publishes it to npm and commits the matching version update. No npm publication or repository push was performed during validation.
