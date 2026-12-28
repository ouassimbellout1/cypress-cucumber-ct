import { configureMount } from '@wassert/cypress-cucumber-ct';

configureMount();

declare global {
  namespace Cypress {
    interface Chainable {
      mount: Cypress.Chainable['mountHtml'];
    }
  }
}
