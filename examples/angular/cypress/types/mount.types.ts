import { ButtonComponent } from '../../src/button.component';

// Compiled by the example's TypeScript 5.9 config; never executed by Cypress.
export function checkAngularMountTypes(): void {
  cy.mount(ButtonComponent, { componentProperties: { initial: 4 } }).then(({ component, fixture }) => {
    const initial: number = component.initial();
    const instance: ButtonComponent = fixture.componentInstance;
    void [initial, instance];
    // @ts-expect-error the input signal contains a number
    const invalid: string = component.initial();
    void invalid;
  });
  // @ts-expect-error Angular componentProperties preserves the input's value type
  cy.mount(ButtonComponent, { componentProperties: { initial: 'invalid' } });
}
