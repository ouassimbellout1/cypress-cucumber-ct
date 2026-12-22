import { mount } from 'cypress/vue';
import { registerVueMount } from '@wassert/cypress-cucumber-ct/vue';

registerVueMount(mount);
