import { configureMount } from '@wassert/cypress-cucumber-ct/mount';
import { registerCounterAdapter, type CounterMount } from './counter-adapter';

registerCounterAdapter();
configureMount({ framework: 'counter' });

declare global {
  namespace Cypress {
    interface Chainable {
      mount: CounterMount;
    }
  }
}
