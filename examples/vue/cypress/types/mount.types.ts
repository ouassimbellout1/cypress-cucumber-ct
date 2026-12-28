import { defineComponent, h, type FunctionalComponent } from 'vue';

const Counter = defineComponent({
  props: { initial: { type: Number, required: true } },
  methods: { increment() { return this.initial + 1; } },
});

const FunctionalCounter: FunctionalComponent<{ initial: number }> = props => h('div', props.initial);

// Compiled by the example's tsconfig. This function is never called by Cypress.
export function checkVueMountTypes(): void {
  cy.mount(Counter, { props: { initial: 4 }, log: false }).then(({ component, wrapper }) => {
    const initial: number = component.initial;
    const incremented: number = component.increment();
    void [initial, incremented, wrapper];
    // @ts-expect-error the mounted instance exposes the real prop type
    const invalid: string = component.initial;
    void invalid;
  });
  // @ts-expect-error the component requires a numeric prop
  cy.mount(Counter, { props: { initial: 'invalid' } });
  cy.mount(FunctionalCounter, { props: { initial: 4 } }).its('wrapper');
  // @ts-expect-error the functional component also requires a numeric prop
  cy.mount(FunctionalCounter, { props: { initial: 'invalid' } });
}
