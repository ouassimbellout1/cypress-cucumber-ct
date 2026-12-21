import { Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';

Given('the button is mounted', () => cy.mount('<button></button>'));
When('I click the button', () => cy.get('button').click());
Then('the button is visible', () => cy.get('button').should('be.visible'));
