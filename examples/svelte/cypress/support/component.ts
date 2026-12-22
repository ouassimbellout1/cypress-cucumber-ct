import { mount } from 'cypress/svelte';
import { registerSvelteMount } from '@wassert/cypress-cucumber-ct/svelte';

registerSvelteMount(mount);
