import './mount.js';
import type { mount } from 'cypress/svelte';
import { registerLegacyMount } from './legacy-mount.js';

export function registerSvelteMount(adapter: typeof mount): void {
  registerLegacyMount(adapter);
}

declare global {
  namespace Cypress {
    interface Chainable {
      mount(html: string): Chainable<JQuery<HTMLElement>>;
      mount(...args: Parameters<typeof mount>): ReturnType<typeof mount>;
    }
  }
}
