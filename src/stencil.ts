// Include the Core's Cypress command declarations for users of this entry.
import './mount.js';
import { registerMountAdapter } from './mount.js';

// Stencil's generated loader must register the project's custom elements in
// the support file. Inserting their tags then invokes the browser lifecycle.
registerMountAdapter({
  name: 'stencil',
  mount: (html: string) => cy.mountHtml(html),
});

declare global {
  namespace Cypress {
    interface Chainable {
      mount(html: string): Chainable<JQuery<HTMLElement>>;
    }
  }
}
