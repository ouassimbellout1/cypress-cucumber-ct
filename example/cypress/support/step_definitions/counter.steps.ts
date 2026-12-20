import { Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { CounterComponent } from '../../component/counter';

if (!customElements.get('counter-component')) {
  customElements.define('counter-component', CounterComponent);
}

Given('the counter component is mounted', () => {
  cy.mount(document.createElement('counter-component'));
});

When('I increment the counter', () => {
  cy.get('button').contains('Increment').click();
});

Then('the counter displays {int}', (count: number) => {
  cy.contains(`Count: ${count}`).should('be.visible');
});
