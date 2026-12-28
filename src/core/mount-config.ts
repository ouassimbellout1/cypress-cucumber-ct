import { MountConfigurationError } from './errors.js';
import type { MountConfig } from './mount-types.js';

export function resolveMountConfig(config: MountConfig): string {
  if (typeof config !== 'object' || config === null || Array.isArray(config)) {
    throw new MountConfigurationError('Pass a mount configuration object to configureMount({ framework: ... }).');
  }
  const framework = config.framework === undefined ? 'auto' : config.framework;
  if (typeof framework !== 'string' || !framework.trim() || framework !== framework.trim()) {
    throw new MountConfigurationError('Set framework to "auto", "html", or a registered adapter name without surrounding whitespace.');
  }
  return framework;
}
