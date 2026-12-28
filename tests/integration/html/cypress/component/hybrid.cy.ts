import {
  configureMount, getActiveMountAdapter, registerMountAdapter,
} from '@wassert/cypress-cucumber-ct';

const first = {
  name: 'first',
  mount: (label: string) => cy.mountHtml(`<button data-adapter="first">${label}</button>`),
};

const second = {
  name: 'second',
  mount: (label: string) => cy.mountHtml(`<button data-adapter="second">${label}</button>`),
};

describe('Hybrid mount resolution', () => {
  it('can configure a named renderer before registering it', () => {
    expect(getActiveMountAdapter().name).to.equal('html');
    configureMount({ framework: 'first' });
    expect(getActiveMountAdapter).to.throw('Register mount adapter "first"');
    registerMountAdapter(first);
    expect(getActiveMountAdapter()).to.equal(first);
    cy.mount('Selected before registration');
    cy.get('[data-adapter="first"]').should('have.text', 'Selected before registration');
  });

  it('retains the spec configuration and selects the only adapter automatically', () => {
    expect(getActiveMountAdapter()).to.equal(first);
    configureMount({ framework: 'auto' });
    expect(getActiveMountAdapter()).to.equal(first);
    cy.get('[data-cy-root]').should('be.empty');
    cy.mount('Automatic selection');
    cy.get('[data-adapter="first"]').should('have.text', 'Automatic selection');
  });

  it('rejects a duplicate name without replacing the first renderer', () => {
    expect(() => registerMountAdapter({ ...second, name: 'first' })).to.throw('already registered');
    expect(getActiveMountAdapter()).to.equal(first);
    cy.mount('Original renderer');
    cy.get('[data-adapter="first"]').should('have.text', 'Original renderer');
  });

  it('reports an ambiguous automatic selection at query and command execution time', () => {
    registerMountAdapter(second);
    expect(getActiveMountAdapter).to.throw('Registered adapters: first, second.');
    cy.on('fail', error => {
      expect(error.message).to.include('Select a mount adapter explicitly');
      expect(error.message).to.include('Registered adapters: first, second.');
      return false;
    });
    cy.mount('Ambiguous');
    cy.then(() => { throw new Error('Expected the ambiguous mount to fail'); });
  });

  it('selects either registered renderer or HTML explicitly', () => {
    configureMount({ framework: 'second' });
    expect(getActiveMountAdapter()).to.equal(second);
    cy.mount('Second renderer');
    cy.get('[data-adapter="second"]').should('have.text', 'Second renderer');

    cy.then(() => configureMount({ framework: 'html' }));
    cy.mount('<p>Native HTML</p>');
    cy.get('[data-cy-root]').find('p').should('have.text', 'Native HTML');
    cy.get('[data-adapter]').should('not.exist');

    cy.then(() => configureMount({ framework: 'first' }));
    cy.mount('First renderer again');
    cy.get('[data-adapter="first"]').should('have.text', 'First renderer again');
  });

  it('reports a forced adapter that is missing at command execution time', () => {
    configureMount({ framework: 'missing' });
    expect(getActiveMountAdapter).to.throw('Register mount adapter "missing"');
    cy.on('fail', error => {
      expect(error.message).to.include('Register mount adapter "missing"');
      expect(error.message).to.include('Registered adapters: first, second.');
      return false;
    });
    cy.mount('Missing');
    cy.then(() => { throw new Error('Expected the missing mount adapter to fail'); });
  });

  it('can recover from an invalid selection and leaves a named selection for the next spec', () => {
    configureMount({ framework: 'second' });
    expect(getActiveMountAdapter()).to.equal(second);
    cy.mount('Recovered');
    cy.get('[data-adapter="second"]').should('have.text', 'Recovered');
  });
});
