import { configureMount, registerMountAdapter, type MountAdapter, type MountConfig } from '@wassert/cypress-cucumber-ct';
import { getActiveMountAdapter, registerMount } from '@wassert/cypress-cucumber-ct/mount';
import { createCucumberFeaturePlugin } from '@wassert/cypress-cucumber-ct/cucumber';

const config: MountConfig = { framework: 'consumer' };
const adapter: MountAdapter<[string, { initial: number }?], string> = {
  name: 'consumer',
  mount: (component, options) => component + (options?.initial ?? 0),
};
configureMount(config);
registerMountAdapter(adapter);
const active: string = getActiveMountAdapter().name;
registerMount(adapter.mount);
void [active, createCucumberFeaturePlugin];
// @ts-expect-error framework names must be strings
configureMount({ framework: 4 });
