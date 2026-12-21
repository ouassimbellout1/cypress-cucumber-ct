type VueComponent = any;

export function registerVueMount(
  mount: (...args: any[]) => any,
): void {
  Cypress.Commands.add('mount', (component: VueComponent) => {
    if (typeof component === 'string') {
      cy.get('[data-cy-root]').then(($root) => {
        $root[0]!.innerHTML = component;
      });
      return;
    }

    mount(component);
  });
}

declare global {
  namespace Cypress {
    interface Chainable {
      mount(component: VueComponent): Cypress.Chainable<void>;
    }
  }
}

export {};
