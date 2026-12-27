import { registerMount } from './mount.js';

export function registerLegacyMount(mount: (...args: any[]) => unknown): void {
  registerMount((component: unknown, ...args: unknown[]) =>
    typeof component === 'string' ? cy.mountHtml(component) : mount(component, ...args),
  );
}
