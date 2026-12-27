# React example

The three scenarios verify that clicking Button increments its count from 4 to 5, that the React adapter renders a string as text, and that `cy.mountHtml()` renders raw markup.

[Scenario](./cypress/component/button.feature) · [Step definitions](./cypress/support/step_definitions/button.steps.ts)

With Chrome installed, run these commands from this folder:

```sh
npm --prefix ../.. install
npm --prefix ../.. run build
npm install --install-links
npm run test:ct
```
