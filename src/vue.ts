// Include the Core's Cypress command declarations for users of this entry.
import './mount.js';
import { registerMountAdapter } from './mount.js';
import type { mount, CyMountOptions, VueTestUtils } from 'cypress/vue';
import { registerLegacyMount } from './legacy-mount.js';

/** Register the native Cypress Vue renderer for automatic or explicit selection. */
export function registerVueAdapter(adapter: typeof mount): void {
  registerMountAdapter({ name: 'vue', mount: adapter });
}

/** @deprecated Use registerVueAdapter and cy.mountHtml for raw markup. */
export function registerVueMount(adapter: typeof mount): void {
  registerLegacyMount('vue', adapter);
}

type VueComponentInstance = { $props: object; $data: object };
type VueWrapper<Instance> = InstanceType<typeof VueTestUtils.VueWrapper<Instance>>;

declare global {
  namespace Cypress {
    interface Chainable {
      mount(html: string): Chainable<JQuery<HTMLElement>>;
      mount<Instance extends VueComponentInstance>(
        component: new (...args: never[]) => Instance,
        options?: CyMountOptions<Instance['$props'], Instance['$data']>,
      ): Chainable<{ wrapper: VueWrapper<Instance>; component: VueWrapper<Instance>['vm'] }>;
      mount<Props extends object>(
        component: (props: Props, ...args: never[]) => unknown,
        options?: CyMountOptions<Props>,
      ): Chainable<{ wrapper: VueWrapper<Props>; component: VueWrapper<Props>['vm'] }>;
      mount(...args: Parameters<typeof mount>): ReturnType<typeof mount>;
    }
  }
}
