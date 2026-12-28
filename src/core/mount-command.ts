import { MountEngine } from './mount-engine.js';

// Each entry point may bundle its own copy of this module. Key the installation
// on the Cypress command registry so copies share state only within that runner.
const installation = Symbol.for('@wassert/cypress-cucumber-ct/mount-engine/v1');

interface MountCommands {
  [installation]?: MountEngine;
  add(name: 'mount' | 'mountHtml', fn: (...args: unknown[]) => unknown): void;
}

interface MountContext {
  Commands: MountCommands;
  on(event: 'test:before:run', cleanup: () => void): void;
}

export function installMount(cypress: MountContext): MountEngine {
  const commands = cypress.Commands;
  if (commands[installation]) return commands[installation];
  const engine = new MountEngine();
  commands.add('mountHtml', (html) => engine.mountHtml(html));
  commands.add('mount', function (this: unknown, ...args) {
    return engine.dispatch(this, args);
  });
  // Keep the DOM visible after a test for Cypress open's interactive debugging.
  cypress.on('test:before:run', () => engine.clearHtml());
  Object.defineProperty(commands, installation, { value: engine });
  return engine;
}
