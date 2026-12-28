import { installMount } from './core/mount-command.js';
import type { MountAdapter, MountConfig } from './core/mount-types.js';

export type { BuiltInFramework, MountAdapter, MountConfig } from './core/mount-types.js';

/** Select a renderer. Resolution is deferred until the adapter is queried or mounted. */
export function configureMount(config: MountConfig = {}): void {
  installMount(Cypress).configure(config);
}

/** Register a named renderer with the current Cypress command context. */
export function registerMountAdapter<Args extends unknown[], Result>(adapter: MountAdapter<Args, Result>): void {
  installMount(Cypress).registry.register(adapter);
}

/** Return the selected renderer, including the built-in HTML fallback. */
export function getActiveMountAdapter(): MountAdapter {
  return installMount(Cypress).getActiveAdapter();
}

export function registerMount<Args extends unknown[], Result>(
  adapter: (...args: Args) => Result,
): void;
export function registerMount(): void;
export function registerMount<Args extends unknown[], Result>(
  adapter?: (...args: Args) => Result,
): void {
  installMount(Cypress).useLegacyMount(adapter);
}

declare global {
  namespace Cypress {
    interface Chainable {
      mountHtml(html: string): Chainable<JQuery<HTMLElement>>;
    }
  }
}
