import { Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { getActiveMountAdapter } from '@wassert/cypress-cucumber-ct/mount';

Given('the button is mounted', () => {
  expect(getActiveMountAdapter().name).to.equal('angular');
  cy.mount('<button-component></button-component>');
});
Given('the component root is empty', () => cy.get('[data-cy-root]').should('be.empty'));
Given('the Angular custom element is mounted', () => {
  cy.mount('<button-component></button-component>');
});
When('I click the button', () => cy.get('button').click());
Then('the count is {int}', (count: number) => cy.get('button').should('have.text', String(count)));
