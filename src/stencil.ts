Cypress.Commands.add('mount', (html: string) => {
  cy.get('[data-cy-root]').then(($root) => {
    $root[0]!.innerHTML = html;
  });
});

declare global {
  namespace Cypress {
    interface Chainable {
      mount(html: string): Cypress.Chainable<void>;
    }
  }
}

export {};
