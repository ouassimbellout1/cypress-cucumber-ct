import { mount } from 'cypress/svelte';
import { registerSvelteAdapter } from '@wassert/cypress-cucumber-ct/svelte';
import ButtonElement from '../../src/Button.svelte';

if (!customElements.get('button-component')) {
  customElements.define('button-component', ButtonElement as unknown as CustomElementConstructor);
}

const mountSvelteWithCustomElements = ((component: unknown, options?: unknown) => {
  if (typeof component === 'string' && component.includes('<button-component')) return cy.mountHtml(component);
  return mount(component as Parameters<typeof mount>[0], options as Parameters<typeof mount>[1]);
}) as typeof mount;

registerSvelteAdapter(mountSvelteWithCustomElements);
