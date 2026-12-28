import { mount } from 'cypress/angular';
import { registerAngularAdapter } from '@wassert/cypress-cucumber-ct/angular';

registerAngularAdapter(mount);
