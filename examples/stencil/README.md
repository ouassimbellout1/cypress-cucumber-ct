# Cypress example

This example imports the package from the repository root with `file:../..` and
uses `cy.mount('<button></button>')` in its Cucumber step to mount and test a button.
Google Chrome must be installed for Cypress Component Testing.

```sh
npm --prefix ../.. install
npm install --install-links
npm run test:ct
```
