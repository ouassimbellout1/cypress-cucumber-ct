import { Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';

Given('the counter component is mounted', () => {
  cy.mount('<counter-component></counter-component>');
});

When('I increment the counter', () => {
  cy.get('counter-component').shadow().find('button').contains('Increment').click();
});

Then('the counter displays {int}', (count: number) => {
  cy.get('counter-component')
    .shadow()
    .find('output')
    .should('have.text', String(count));
});
