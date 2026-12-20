import { createElement } from 'react';
import { mount } from 'cypress/react';
import { Counter } from '../../src/Counter';

Cypress.Commands.add('mountCounter', () => { mount(createElement(Counter)); });

declare global {
  namespace Cypress {
    interface Chainable { mountCounter(): Chainable<void> }
  }
}
