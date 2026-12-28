import { registerReactAdapter } from '@wassert/cypress-cucumber-ct/react';
import { registerVueAdapter } from '@wassert/cypress-cucumber-ct/vue';
import { registerSvelteAdapter } from '@wassert/cypress-cucumber-ct/svelte';
import { registerAngularAdapter } from '@wassert/cypress-cucumber-ct/angular';
import '@wassert/cypress-cucumber-ct/stencil';

cy.mountHtml('<button>Native HTML</button>');
void [registerReactAdapter, registerVueAdapter, registerSvelteAdapter, registerAngularAdapter];
