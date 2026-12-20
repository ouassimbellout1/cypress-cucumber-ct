import { Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';

Given('the Svelte counter is mounted', () => cy.mountCounter());
When('I increment the counter', () => cy.get('[data-cy=counter]').click());
Then('the counter displays {int}', (count: number) => cy.get('[data-cy=counter]').should('have.text', `Count: ${count}`));
