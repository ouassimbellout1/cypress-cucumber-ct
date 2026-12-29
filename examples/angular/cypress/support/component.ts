import { mount } from 'cypress/angular';
import { createCustomElement } from '@angular/elements';
import { createApplication } from '@angular/platform-browser';
import { registerAngularAdapter } from '@wassert/cypress-cucumber-ct/angular';
import { ButtonComponent, INCREMENT } from '../../src/button.component';

const app = await createApplication({ providers: [{ provide: INCREMENT, useValue: 2 }] });
if (!customElements.get('button-component')) {
  customElements.define('button-component', createCustomElement(ButtonComponent, { injector: app.injector }));
}

const mountAngularWithCustomElements = ((component: unknown, options?: unknown) => {
  if (typeof component === 'string' && component.includes('<button-component')) return cy.mountHtml(component);
  return mount(component as Parameters<typeof mount>[0], options as Parameters<typeof mount>[1]);
}) as typeof mount;

registerAngularAdapter(mountAngularWithCustomElements);
