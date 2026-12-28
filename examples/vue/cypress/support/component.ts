import { mount } from 'cypress/vue';
import { registerVueAdapter } from '@wassert/cypress-cucumber-ct/vue';

registerVueAdapter(mount);
