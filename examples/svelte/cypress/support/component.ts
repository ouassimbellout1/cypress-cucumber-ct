import { mount } from 'cypress/svelte';
import { registerMount } from '@wassert/cypress-cucumber-ct/mount';

registerMount(mount);

declare global {
  namespace Cypress {
    interface Chainable {
      mount: typeof mount;
    }
  }
}
