import { registerMount } from './mount.js';

registerMount();

declare global {
  namespace Cypress {
    interface Chainable {
      mount(html: string): Chainable<JQuery<HTMLElement>>;
    }
  }
}

export {};
