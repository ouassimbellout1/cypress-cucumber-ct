import { MountConfigurationError } from './errors.js';
import type { MountAdapter } from './mount-types.js';

export function resolveMountAdapter(
  adapters: ReadonlyMap<string, MountAdapter>,
  framework: string,
): MountAdapter | undefined {
  if (framework === 'html') return undefined;
  if (framework !== 'auto') {
    const adapter = adapters.get(framework);
    if (!adapter) {
      const names = [...adapters.keys()].sort().join(', ') || '(none)';
      throw new MountConfigurationError(`Register mount adapter "${framework}" before mounting or select another framework using configureMount({ framework: ... }). Registered adapters: ${names}.`);
    }
    return adapter;
  }
  if (adapters.size > 1) {
    const names = [...adapters.keys()].sort().join(', ');
    throw new MountConfigurationError(`Select a mount adapter explicitly using configureMount({ framework: ... }). Registered adapters: ${names}.`);
  }
  return adapters.values().next().value;
}
