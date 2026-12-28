import react = require('@wassert/cypress-cucumber-ct/react');
import vue = require('@wassert/cypress-cucumber-ct/vue');
import svelte = require('@wassert/cypress-cucumber-ct/svelte');
import angular = require('@wassert/cypress-cucumber-ct/angular');
import stencil = require('@wassert/cypress-cucumber-ct/stencil');

cy.mountHtml('<button>Native HTML</button>');
void [react.registerReactAdapter, vue.registerVueAdapter, svelte.registerSvelteAdapter, angular.registerAngularAdapter, stencil];
