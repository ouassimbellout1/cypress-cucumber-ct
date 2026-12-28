/** A renderer's complete argument tuple and return value, with its unique name.
 * Framework renderers own their initialization and teardown, including cleanup
 * between Cypress tests. The Core forwards arguments and results unchanged.
 */
export interface MountAdapter<Args extends unknown[] = never[], Result = unknown> {
  readonly name: string;
  readonly mount: (...args: Args) => Result;
}

export type BuiltInFramework = 'auto' | 'html' | 'react' | 'vue' | 'svelte' | 'stencil' | 'angular';

export interface MountConfig {
  /** Registered adapter name, or auto (default) or html. */
  framework?: BuiltInFramework | (string & {});
}
