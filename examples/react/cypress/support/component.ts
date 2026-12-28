import { mount } from 'cypress/react';
import { registerReactAdapter } from '@wassert/cypress-cucumber-ct/react';

function mountReact(component: Parameters<typeof mount>[0], options?: Parameters<typeof mount>[1]) {
  return mount(component, { strict: true, ...options });
}

registerReactAdapter(mountReact);
