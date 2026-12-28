// Include the Core's Cypress command declarations for users of this entry.
import './mount.js';
import type { mount, MountConfig, MountResponse } from 'cypress/angular';
import { registerMountAdapter } from './mount.js';

/** Register the native Cypress Angular renderer in a compatible Angular CT project. */
export function registerAngularAdapter(adapter: typeof mount): void {
  registerMountAdapter({ name: 'angular', mount: adapter });
}

declare global {
  namespace Cypress {
    interface Chainable {
      mount<T>(component: (new (...args: never[]) => T) | string, config?: MountConfig<T>): Chainable<MountResponse<T>>;
    }
  }
}
