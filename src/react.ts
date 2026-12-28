// Include the Core's Cypress command declarations for users of this entry.
import './mount.js';
import { registerMountAdapter } from './mount.js';
import type { mount } from 'cypress/react';
import { registerLegacyMount } from './legacy-mount.js';

/** Register the native Cypress React renderer for automatic or explicit selection. */
export function registerReactAdapter(adapter: typeof mount): void {
  registerMountAdapter({ name: 'react', mount: adapter });
}

/** @deprecated Use registerReactAdapter and cy.mountHtml for raw markup. */
export function registerReactMount(adapter: typeof mount): void {
  registerLegacyMount('react', adapter);
}

declare global {
  namespace Cypress {
    interface Chainable {
      mount(html: string): Chainable<JQuery<HTMLElement>>;
      mount(...args: Parameters<typeof mount>): ReturnType<typeof mount>;
    }
  }
}
