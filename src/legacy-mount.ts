import { configureMount, registerMountAdapter } from './mount.js';
import type { MountAdapter } from './core/mount-types.js';

/** Preserve legacy HTML-string routing and explicitly select the renderer. */
export function registerLegacyMount(name: string, mount: MountAdapter['mount']): void {
  registerMountAdapter({
    name,
    mount: (component: unknown, ...args: unknown[]) =>
      typeof component === 'string' ? cy.mountHtml(component) : Reflect.apply(mount, undefined, [component, ...args]),
  });
  configureMount({ framework: name });
}
