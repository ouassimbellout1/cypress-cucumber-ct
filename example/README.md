# Cypress example

This example imports the package from its parent directory with `file:..` and
tests a Stencil counter component compiled as a custom element.
Google Chrome must be installed for Cypress Component Testing.

```sh
npm --prefix .. install
npm install --install-links
npm run test:component
```
