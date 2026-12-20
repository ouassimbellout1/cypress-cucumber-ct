Cypress.Commands.add('mount', (component: HTMLElement) => {
  return cy.get('[data-cy-root]').then(($root) => {
    $root[0]?.append(component);
    return cy.wrap(component);
  });
});

declare global {
  namespace Cypress {
    interface Chainable {
      mount(component: HTMLElement): Cypress.Chainable<JQuery<HTMLElement>>;
    }
  }
}
