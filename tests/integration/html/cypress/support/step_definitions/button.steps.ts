import { Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { getActiveMountAdapter } from '@wassert/cypress-cucumber-ct/mount';

Given('the button is mounted', () => {
  expect(getActiveMountAdapter().name).to.equal('html');
  cy.mount('<button type="button">Submit</button>');
});

Given('the component root is empty', () => cy.get('[data-cy-root]').should('be.empty'));
When('I click the button', () => cy.get('button').click());
Then('the button remains visible', () => cy.get('button').should('be.visible').and('have.text', 'Submit'));
