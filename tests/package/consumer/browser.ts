import { configureMount, registerMountAdapter, type MountAdapter } from '@wassert/cypress-cucumber-ct';
// @ts-expect-error the browser entry has no Node Cucumber plugin
import { createCucumberFeaturePlugin } from '@wassert/cypress-cucumber-ct';

const adapter: MountAdapter<[string], Cypress.Chainable<JQuery<HTMLElement>>> = {
  name: 'html-custom',
  mount: html => cy.mountHtml(html),
};
configureMount();
registerMountAdapter(adapter);
void createCucumberFeaturePlugin;
