import { mount } from 'cypress/react';
import { registerMount } from '@wassert/cypress-cucumber-ct/mount';

function mountReact(component: Parameters<typeof mount>[0], options?: Parameters<typeof mount>[1]) {
  return mount(component, { strict: true, ...options });
}

registerMount(mountReact);

declare global {
  namespace Cypress {
    interface Chainable {
      mount: typeof mountReact;
    }
  }
}
