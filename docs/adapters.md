# Implementing mount adapters

A mount adapter has a unique name and a renderer function. The argument tuple represents the renderer's actual parameters and the result represents its actual Cypress subject.

```ts
import { registerMountAdapter, configureMount, type MountAdapter } from '@wassert/cypress-cucumber-ct/mount';

type Component = (document: Document) => HTMLElement;
type Options = { className?: string };
type Result = { element: HTMLElement };

let mounted: HTMLElement | undefined;
function cleanup() {
  mounted?.remove();
  mounted = undefined;
}

const adapter: MountAdapter<[Component, Options?], Cypress.Chainable<Result>> = {
  name: 'dom-component',
  mount(component, options) {
    return cy.get<HTMLElement>('[data-cy-root]').should('have.length', 1).then(($root) => {
      cleanup();
      const root = $root[0]!;
      const element = component(root.ownerDocument);
      if (options?.className) element.className = options.className;
      root.replaceChildren(element);
      mounted = element;
      return { element };
    });
  },
};

registerMountAdapter(adapter);
Cypress.on('test:before:run', cleanup);
configureMount({ framework: 'dom-component' });

declare global {
  namespace Cypress {
    interface Chainable {
      mount: typeof adapter.mount;
    }
  }
}
```

The support file registers the adapter once per spec. The adapter owns the elements, listeners, subscriptions and framework instances it creates. Dispose the previous component on remount. Register a lifecycle hook for cleanup before the next test, keeping the current DOM available for inspection when Cypress finishes a test. The [custom counter example](../examples/custom/README.md) verifies listener disposal and remounting in a real browser.

The Core forwards options unchanged; there is no universal `props`, `providers` or `styles` object. Native framework renderers define the meaning of component input, options and returned subject. `cy.mountHtml` always uses the built-in HTML renderer. Before switching from a mounted framework to another renderer or HTML within the same test, run the framework's cleanup first.

## Verified framework integrations

All integrations below were exercised with Cypress 16.6.0 in Chrome. Versions refer to the example installations.

| Renderer | Runtime | DevServer | Feature compiler |
| --- | --- | --- | --- |
| HTML | DOM | Vite 8 | Cucumber feature plugin |
| React | 19.3.1 | Vite 8 | Cucumber feature plugin |
| Vue | 3.5.48 | Vite 8 | Cucumber feature plugin |
| Svelte | 5.63.0 | Vite 8 | Cucumber feature plugin |
| Stencil | 4.45.7 | Vite 8 | Cucumber feature plugin |
| Angular | 21.2.28 | Webpack 5.112.0 | Badeball Webpack loader |
| Custom counter | DOM | Vite 8 | Cucumber feature plugin |

The React, Vue, Svelte and Angular examples register their button components as `<button-component>` Custom Elements. Their steps all mount the same markup with `cy.mount('<button-component></button-component>')`; each example adapter routes that markup to the HTML renderer. The framework component itself is rendered by React, Vue, Svelte, or Angular Elements. Stencil uses its generated custom element directly. Svelte's official Cypress support is alpha. Angular uses Angular DevKit 21.2.34 and TypeScript 5.9.3 in an isolated example. See the [Angular example](../examples/angular/README.md).
