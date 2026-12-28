import { Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { getActiveMountAdapter } from '@wassert/cypress-cucumber-ct/mount';
import Button from '@components/Button.svelte';

Given('the button is mounted', () => {
  expect(getActiveMountAdapter().name).to.equal('svelte');
  cy.mount(Button, { props: { initial: 4 } }).its('component').should('exist');
});
When('I click the button', () => cy.get('button').click());
Then('the count is {int}', (count: number) => cy.get('button').should('have.text', String(count)));

Given('the component root is empty', () => cy.get('[data-cy-root]').should('be.empty'));
