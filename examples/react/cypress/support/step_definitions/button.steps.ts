import { Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { getActiveMountAdapter } from '@wassert/cypress-cucumber-ct/mount';
import { createElement } from 'react';
import { Button } from '../../../src/Button';

Given('the button is mounted', () => {
  expect(getActiveMountAdapter().name).to.equal('react');
  cy.mount(createElement(Button, { initial: 4 }), { log: false }).its('rerender').should('be.a', 'function');
});
When('I click the button', () => cy.get('button').click());
Then('the count is {int}', (count: number) => cy.get('button').should('have.text', String(count)));

const markup = '<button>Save</button>';
Given('I mount markup as React text', () => cy.mount(markup));
Then('the markup is displayed as text', () => cy.get('[data-cy-root]').should('have.text', markup));
Given('I mount markup as HTML', () => cy.mountHtml(markup));
Then('the HTML button is rendered', () => cy.get('button').should('have.text', 'Save'));

Given('the component root is empty', () => cy.get('[data-cy-root]').should('be.empty'));
