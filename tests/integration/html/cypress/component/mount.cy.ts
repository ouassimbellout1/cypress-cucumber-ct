import { getActiveMountAdapter, registerMountAdapter } from '@wassert/cypress-cucumber-ct';

describe('HTML mount', () => {
  it('selects HTML automatically, returns the root and replaces its contents', () => {
    expect(getActiveMountAdapter().name).to.equal('html');
    cy.mount('<button id="first">First</button>').should('have.attr', 'data-cy-root');
    cy.get('#first').should('have.text', 'First');
    cy.mount('<button id="second">Second</button>');
    cy.get('#first').should('not.exist');
    cy.get('#second').should('have.text', 'Second');
  });

  it('starts the next test with an empty root', () => {
    cy.get('[data-cy-root]').should('be.empty');
    cy.mountHtml('<p>Explicit HTML</p>');
    cy.get('p').should('have.text', 'Explicit HTML');
  });

  it('starts a fresh registry and can reuse a name from another spec', () => {
    expect(getActiveMountAdapter().name).to.equal('html');
    const adapter = { name: 'first', mount: (html: string) => cy.mountHtml(html) };
    registerMountAdapter(adapter);
    expect(getActiveMountAdapter()).to.equal(adapter);
    cy.mount('<button>Fresh registry</button>');
    cy.get('button').should('have.text', 'Fresh registry');
  });
});
