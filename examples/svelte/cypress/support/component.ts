import { mount } from 'cypress/svelte';
import Counter from '../../src/Counter.svelte';

Cypress.Commands.add('mountCounter', () => { mount(Counter); });

declare global {
  namespace Cypress {
    interface Chainable { mountCounter(): Chainable<void> }
  }
}
