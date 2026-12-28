# Stencil example

The first scenario mounts the registered `<button-component>`, clicks the button in its shadow root and checks that its output reaches 1.

A separate scenario verifies an empty component root before remounting. The mount step also checks the active named adapter.

[Scenario](./cypress/component/button.feature) · [Step definitions](./cypress/support/step_definitions/button.steps.ts)

With Chrome installed, run these commands from this folder:

```sh
npm --prefix ../.. install
npm --prefix ../.. run build
npm install --install-links
npm run test:ct
```
