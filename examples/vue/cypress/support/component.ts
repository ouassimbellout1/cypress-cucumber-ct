import { mount } from 'cypress/vue';
import { defineCustomElement } from 'vue';
import { registerVueAdapter } from '@wassert/cypress-cucumber-ct/vue';
import Button from '../../src/Button.vue';

if (!customElements.get('button-component')) {
  customElements.define('button-component', defineCustomElement(Button, { shadowRoot: false }));
}

const mountVueWithCustomElements = ((component: unknown, options?: unknown) => {
  if (typeof component === 'string' && component.includes('<button-component')) return cy.mountHtml(component);
  return mount(component as Parameters<typeof mount>[0], options as Parameters<typeof mount>[1]);
}) as typeof mount;

registerVueAdapter(mountVueWithCustomElements);
