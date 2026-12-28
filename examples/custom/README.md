# Custom mount adapter example

This framework-free example registers a renderer named `counter` in the Universal Mount Core. The component factory accepts a typed options object and returns its DOM element and a disposal function. The adapter yields that result, handles remounts, and uses Cypress's `test:before:run` event to remove the previous element and its click listener.

- [Custom adapter](./cypress/support/counter-adapter.ts)
- [Counter factory](./src/counter.ts)
- [Cucumber scenarios](./cypress/component/counter.feature)

The project uses the repository's installed Cypress, Vite and Badeball dependencies. Run the following from the repository root with Chrome installed:

```sh
npm install
npm run test:ct:custom
```

The scenarios verify options, the returned mount result, interaction, listener disposal on remount, and cleanup between tests. The Cypress dev server uses its bare Vite configuration; `configureMount({ framework: 'counter' })` only selects the renderer in the browser.
