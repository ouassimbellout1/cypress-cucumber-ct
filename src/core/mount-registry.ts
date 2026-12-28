import { MountConfigurationError } from './errors.js';
import { resolveMountAdapter } from './mount-resolver.js';
import type { MountAdapter } from './mount-types.js';

export class MountRegistry {
  private readonly adapters = new Map<string, MountAdapter>();

  register(adapter: MountAdapter): void {
    const name = adapter?.name;
    if (typeof name !== 'string' || !name.trim() || name !== name.trim() || ['auto', 'html'].includes(name)) {
      throw new MountConfigurationError('Use a non-empty adapter name other than "auto" or "html", without surrounding whitespace.');
    }
    if (typeof adapter.mount !== 'function') {
      throw new TypeError(`Mount adapter "${name}" requires a mount function.`);
    }
    if (this.adapters.has(name)) {
      throw new MountConfigurationError(`Mount adapter "${name}" is already registered. Register each adapter name once per Cypress spec.`);
    }
    this.adapters.set(name, adapter);
  }

  resolve(framework: string): MountAdapter | undefined {
    return resolveMountAdapter(this.adapters, framework);
  }
}
