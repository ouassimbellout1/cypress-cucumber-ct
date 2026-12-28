import { HtmlMount } from './html-mount.js';
import { resolveMountConfig } from './mount-config.js';
import { MountRegistry } from './mount-registry.js';
import type { MountAdapter, MountConfig } from './mount-types.js';

export class MountEngine {
  readonly registry = new MountRegistry();
  private readonly html = new HtmlMount();
  private readonly htmlAdapter: MountAdapter = {
    name: 'html',
    mount: (html: unknown) => this.html.mount(html),
  };
  private framework = 'auto';
  private legacyAdapter?: MountAdapter;

  configure(config: MountConfig): void {
    this.framework = resolveMountConfig(config);
    this.legacyAdapter = undefined;
  }

  // The legacy API preserves the original Cypress command's Mocha context.
  useLegacyMount(mount?: MountAdapter['mount']): void {
    this.framework = 'html';
    this.legacyAdapter = mount ? { name: 'legacy', mount } : undefined;
  }

  getActiveAdapter(): MountAdapter {
    return this.legacyAdapter ?? this.registry.resolve(this.framework) ?? this.htmlAdapter;
  }

  dispatch(context: unknown, args: unknown[]): unknown {
    const adapter = this.getActiveAdapter();
    if (adapter !== this.htmlAdapter) this.html.clear();
    return Reflect.apply(adapter.mount, adapter === this.legacyAdapter ? context : adapter, args);
  }

  mountHtml(html: unknown): Cypress.Chainable<JQuery<HTMLElement>> {
    return this.html.mount(html);
  }

  clearHtml(): void {
    this.html.clear();
  }
}
