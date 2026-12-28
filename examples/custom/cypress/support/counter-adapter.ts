import { registerMountAdapter } from '@wassert/cypress-cucumber-ct/mount';
import type { CounterComponent, CounterOptions, MountedCounter } from '../../src/counter';

export type CounterMount = (component: CounterComponent, options?: CounterOptions) => Cypress.Chainable<MountedCounter>;

export function registerCounterAdapter(): void {
  let mounted: MountedCounter | undefined;

  function cleanup(): void {
    mounted?.dispose();
    mounted?.element.remove();
    mounted = undefined;
  }

  const mount: CounterMount = (component, options) => cy.get<HTMLElement>('[data-cy-root]')
    .should('have.length', 1)
    .then($root => {
      cleanup();
      const root = $root[0]!;
      const result = component(root.ownerDocument, options);
      root.replaceChildren(result.element);
      mounted = result;
      return result;
    });

  registerMountAdapter({ name: 'counter', mount });
  // The renderer owns its listeners and DOM, including cleanup between tests.
  Cypress.on('test:before:run', cleanup);
}
