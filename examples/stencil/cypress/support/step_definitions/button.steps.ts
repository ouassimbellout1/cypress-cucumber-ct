import { Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';


Given('the button is mounted', () => {
  cy.mount('<button-component></button-component>');
});
When('I click the button', () => cy.get('button-component').shadow().find('button').click());
Then('the count is {int}', (count: number) => cy.get('button-component').shadow().find('output').should('have.text', String(count)));
