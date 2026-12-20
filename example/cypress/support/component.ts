import { defineCustomElements } from '../../loader';

defineCustomElements();

Cypress.Commands.add('mount', (html: string) => {
  return cy.get('[data-cy-root]').then(($root) => {
    $root[0]!.innerHTML = html;
  });
});

declare global {
  namespace Cypress {
    interface Chainable {
      mount(component: string): Cypress.Chainable<void>;
    }
  }
}
