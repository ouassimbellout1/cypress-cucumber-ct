import type { mount as CypressReactMount } from 'cypress/react';

type ReactComponent = Parameters<typeof CypressReactMount>[0];

export function registerReactMount(mount: (...args: any[]) => any): void {
  Cypress.Commands.add('mount', (component: ReactComponent) => {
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
      mount(component: ReactComponent): Cypress.Chainable<void>;
    }
  }
}

export {};
