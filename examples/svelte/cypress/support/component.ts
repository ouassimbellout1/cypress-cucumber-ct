import { mount } from 'cypress/svelte';
import { registerSvelteAdapter } from '@wassert/cypress-cucumber-ct/svelte';

registerSvelteAdapter(mount);
