# Svelte example

The example compiles Button.svelte as the `<button-component>` Custom Element. Its step mounts the element with `cy.mount('<button-component></button-component>')`, then clicks the button to reach 5.

A separate scenario verifies an empty component root before remounting. The mount step also checks the active named adapter.

[Scenario](./cypress/component/button.feature) · [Step definitions](./cypress/support/step_definitions/button.steps.ts)

With Chrome installed, run these commands from this folder:

```sh
npm --prefix ../.. install
npm --prefix ../.. run build
npm install --install-links
npm run test:ct
```
