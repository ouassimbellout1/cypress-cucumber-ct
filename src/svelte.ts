import type { mount as CypressSvelteMount } from 'cypress/svelte';

type SvelteComponent = Parameters<typeof CypressSvelteMount>[0];
type SvelteMountComponent = SvelteComponent | string;

export function registerSvelteMount(
  mount: (...args: any[]) => any,
): void {
  Cypress.Commands.add('mount', (component: SvelteMountComponent) => {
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
      mount(component: SvelteMountComponent): Cypress.Chainable<void>;
    }
  }
}

export {};
