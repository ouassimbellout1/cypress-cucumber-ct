# Stencil example

The scenario mounts the registered `<button-component>`, clicks the button in its shadow root and checks that its output reaches 1.

[Scenario](./cypress/component/button.feature) · [Step definitions](./cypress/support/step_definitions/button.steps.ts)

With Chrome installed, run these commands from this folder:

```sh
npm --prefix ../.. install
npm --prefix ../.. run build
npm install --install-links
npm run test:ct
```
