import { mount } from 'cypress/vue';
import Counter from '../../src/Counter.vue';

Cypress.Commands.add('mountCounter', () => { mount(Counter); });

declare global {
  namespace Cypress {
    interface Chainable { mountCounter(): Chainable<void> }
  }
}
