import { Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import Button from '@components/Button.vue';

Given('the button is mounted', () => {
  cy.mount(Button, { props: { initial: 4 } }).its('wrapper').should('exist');
});
When('I click the button', () => cy.get('button').click());
Then('the count is {int}', (count: number) => cy.get('button').should('have.text', String(count)));
