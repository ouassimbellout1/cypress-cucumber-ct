import { mount } from 'cypress/react';
import { registerReactAdapter } from '@wassert/cypress-cucumber-ct/react';
import '../../src/button-element';

function mountReact(component: Parameters<typeof mount>[0], options?: Parameters<typeof mount>[1]) {
  return mount(component, { strict: true, ...options });
}

const mountReactWithCustomElements = ((component: Parameters<typeof mount>[0], options?: Parameters<typeof mount>[1]) => {
  if (typeof component === 'string' && component.includes('<button-component')) return cy.mountHtml(component);
  return mountReact(component, options);
}) as typeof mount;

registerReactAdapter(mountReactWithCustomElements);
