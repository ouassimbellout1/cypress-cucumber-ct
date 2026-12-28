import { Given, Then, When } from '@badeball/cypress-cucumber-preprocessor';
import { getActiveMountAdapter } from '@wassert/cypress-cucumber-ct/mount';
import { ButtonComponent, INCREMENT } from '../../../src/button.component';

Given('the button is mounted', () => {
  expect(getActiveMountAdapter().name).to.equal('angular');
  cy.mount(ButtonComponent, {
    componentProperties: { initial: 4 },
    providers: [{ provide: INCREMENT, useValue: 2 }],
  }).then(({ component, fixture }) => {
    expect(component.initial()).to.equal(4);
    expect(fixture.componentInstance).to.equal(component);
  });
});
Given('the component root is empty', () => cy.get('[data-cy-root]').should('be.empty'));
Given('the button template is mounted', () => {
  cy.mount('<example-button [initial]="4"></example-button>', { imports: [ButtonComponent] });
});
When('I click the button', () => cy.get('button').click());
Then('the count is {int}', (count: number) => cy.get('button').should('have.text', String(count)));
