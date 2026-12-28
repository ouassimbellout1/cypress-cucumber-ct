import { Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { getActiveMountAdapter } from '@wassert/cypress-cucumber-ct/mount';


Given('the button is mounted', () => {
  expect(getActiveMountAdapter().name).to.equal('stencil');
  cy.mount('<button-component></button-component>');
});
When('I click the button', () => cy.get('button-component').shadow().find('button').click());
Then('the count is {int}', (count: number) => cy.get('button-component').shadow().find('output').should('have.text', String(count)));

Given('the component root is empty', () => cy.get('[data-cy-root]').should('be.empty'));
