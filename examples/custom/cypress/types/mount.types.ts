import { createCounter } from '../../src/counter';

export function checkCustomMountTypes(): void {
  cy.mount(createCounter, { initial: 4 }).then(({ element, dispose }) => {
    const button: HTMLButtonElement = element;
    const cleanup: () => void = dispose;
    void [button, cleanup];
  });
  // @ts-expect-error the custom renderer accepts a numeric initial value
  cy.mount(createCounter, { initial: 'invalid' });
}
