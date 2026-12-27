function mountHtml(html: string): Cypress.Chainable<JQuery<HTMLElement>> {
  if (typeof html !== 'string') {
    throw new TypeError('Expected an HTML string. Use registerMount(adapter) to mount components.');
  }
  return cy.get('[data-cy-root]').then(($root) => {
    $root[0]!.innerHTML = html;
    return $root;
  });
}

export function registerMount<Args extends unknown[], Result>(
  adapter: (...args: Args) => Result,
): void;
export function registerMount(): void;
export function registerMount<Args extends unknown[], Result>(
  adapter?: (...args: Args) => Result,
): void {
  Cypress.Commands.add('mountHtml', mountHtml);
  // The consuming support file declares cy.mount with its own adapter signature.
  const mount = adapter ?? mountHtml;
  const commands: { add(name: 'mount', fn: typeof mount): void } = Cypress.Commands;
  commands.add('mount', mount);
}

declare global {
  namespace Cypress {
    interface Chainable {
      mountHtml(html: string): Chainable<JQuery<HTMLElement>>;
    }
  }
}
