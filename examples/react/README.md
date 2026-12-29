# React example

The scenarios register Button as the `<button-component>` Custom Element and mount it with `cy.mount('<button-component></button-component>')`. They also verify that the React adapter renders an ordinary string as text and that `cy.mountHtml()` renders raw markup.

A separate scenario verifies an empty component root before remounting. The mount step also checks the active named adapter.

[Scenario](./cypress/component/button.feature) · [Step definitions](./cypress/support/step_definitions/button.steps.ts)

With Chrome installed, run these commands from this folder:

```sh
npm --prefix ../.. install
npm --prefix ../.. run build
npm install --install-links
npm run test:ct
```
