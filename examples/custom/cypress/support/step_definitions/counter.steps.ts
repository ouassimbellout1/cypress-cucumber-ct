import { Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { getActiveMountAdapter } from '@wassert/cypress-cucumber-ct/mount';
import { createCounter, type MountedCounter } from '../../../src/counter';

let previous: MountedCounter | undefined;

function assertDisposed(counter: MountedCounter | undefined): void {
  expect(counter, 'previous mounted counter').to.exist;
  const button = counter!.element;
  expect(button.isConnected).to.equal(false);
  const count = button.textContent;
  button.click();
  expect(button.textContent, 'disposed listener should not change the counter').to.equal(count);
}

Given('the counter is mounted with initial count {int}', (initial: number) => {
  expect(getActiveMountAdapter().name).to.equal('counter');
  cy.mount(createCounter, { initial }).then(result => { previous = result; });
});
When('I click the counter', () => cy.get('button').click());
Then('the count is {int}', (count: number) => cy.get('button').should('have.text', String(count)));
Given('the previous counter is disposed and the root is empty', () => {
  cy.get('[data-cy-root]').should('be.empty');
  cy.then(() => assertDisposed(previous));
});
When('I remount the counter with initial count {int}', (initial: number) => {
  cy.mount(createCounter, { initial }).then(result => {
    assertDisposed(previous);
    previous = result;
  });
});
