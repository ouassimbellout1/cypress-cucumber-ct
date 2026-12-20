import React from 'react';
import { Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';

function Counter() {
  const [count, setCount] = React.useState(0);
  return React.createElement(
    'section',
    null,
    React.createElement('p', { 'aria-live': 'polite' }, `Count: ${count}`),
    React.createElement(
      'button',
      { type: 'button', onClick: () => setCount((value) => value + 1) },
      'Increment',
    ),
  );
}

Given('the counter component is mounted', () => {
  cy.mount(React.createElement(Counter));
});

When('I increment the counter', () => {
  cy.get('button').contains('Increment').click();
});

Then('the counter displays {int}', (count: number) => {
  cy.contains(`Count: ${count}`).should('be.visible');
});
