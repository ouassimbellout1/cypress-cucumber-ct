import root = require('@wassert/cypress-cucumber-ct');
import mount = require('@wassert/cypress-cucumber-ct/mount');
import cucumber = require('@wassert/cypress-cucumber-ct/cucumber');

const config: root.MountConfig = { framework: 'auto' };
const adapter: mount.MountAdapter<[string], number> = { name: 'consumer', mount: value => value.length };
root.configureMount(config);
mount.registerMountAdapter(adapter);
const active: string = root.getActiveMountAdapter().name;
void [active, cucumber.createCucumberFeaturePlugin];
