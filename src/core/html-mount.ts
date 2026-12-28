const ROOT_SELECTOR = '[data-cy-root]';

/** The HTML renderer owns only content that it mounted itself. */
export class HtmlMount {
  private root?: HTMLElement;

  mount(html: unknown): Cypress.Chainable<JQuery<HTMLElement>> {
    if (typeof html !== 'string') {
      throw new TypeError('Expected an HTML string. Register a mount adapter to mount framework components.');
    }
    return cy.get<HTMLElement>(ROOT_SELECTOR).should('have.length', 1).then(($root) => {
      this.root = $root[0]!;
      // HTML is supplied by the test author, including custom element markup.
      this.root.innerHTML = html;
      return $root;
    });
  }

  clear(): void {
    this.root?.replaceChildren();
    this.root = undefined;
  }
}
