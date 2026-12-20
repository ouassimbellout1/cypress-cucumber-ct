import { Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import '../../../dist/components/counter-component';

Given('the counter component is mounted', () => {
  cy.mount(document.createElement('counter-component'));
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
