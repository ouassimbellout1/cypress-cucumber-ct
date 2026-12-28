// Include the Core's Cypress command declarations for users of this entry.
import './mount.js';
import { registerMountAdapter } from './mount.js';
import type { mount } from 'cypress/svelte';
import { registerLegacyMount } from './legacy-mount.js';

/** Register the native Cypress Svelte renderer for automatic or explicit selection. */
export function registerSvelteAdapter(adapter: typeof mount): void {
  registerMountAdapter({ name: 'svelte', mount: adapter });
}

/** @deprecated Use registerSvelteAdapter and cy.mountHtml for raw markup. */
export function registerSvelteMount(adapter: typeof mount): void {
  registerLegacyMount('svelte', adapter);
}

declare global {
  namespace Cypress {
    interface Chainable {
      mount(html: string): Chainable<JQuery<HTMLElement>>;
      mount(...args: Parameters<typeof mount>): ReturnType<typeof mount>;
    }
  }
}
