import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { lstatSync } from 'node:fs';
import { build } from 'esbuild';
import * as root from '@wassert/cypress-cucumber-ct';
import * as mount from '@wassert/cypress-cucumber-ct/mount';
import * as cucumber from '@wassert/cypress-cucumber-ct/cucumber';

const require = createRequire(import.meta.url);
const name = '@wassert/cypress-cucumber-ct';
assert.ok(!lstatSync(new URL(`./node_modules/${name}`, import.meta.url)).isSymbolicLink());
assert.equal(typeof root.createCucumberFeaturePlugin, 'function');
assert.equal(typeof cucumber.createCucumberFeaturePlugin, 'function');
assert.equal(typeof require(name).createCucumberFeaturePlugin, 'function');
assert.equal(typeof require(`${name}/cucumber`).createCucumberFeaturePlugin, 'function');
for (const framework of ['react', 'vue', 'svelte', 'angular']) {
  const helper = `register${framework[0].toUpperCase()}${framework.slice(1)}Adapter`;
  assert.equal(typeof (await import(`${name}/${framework}`))[helper], 'function');
  assert.equal(typeof require(`${name}/${framework}`)[helper], 'function');
}
for (const runtime of ['react', 'react-dom', 'vue', 'svelte', '@angular/core', '@stencil/core']) {
  assert.throws(() => require.resolve(runtime), { code: 'MODULE_NOT_FOUND' });
}

function context() {
  const handlers = new Map();
  return {
    handlers,
    Commands: { add(command, handler) {
      assert.ok(!handlers.has(command), `Duplicate ${command} command`);
      handlers.set(command, handler);
    } },
    on() {},
  };
}

globalThis.Cypress = context();
root.configureMount();
const adapter = { name: 'consumer', mount: (value, options) => ({ value, options }) };
require(`${name}/mount`).registerMountAdapter(adapter);
assert.equal(mount.getActiveMountAdapter(), adapter);
assert.deepEqual(Cypress.handlers.get('mount')('component', { initial: 2 }), { value: 'component', options: { initial: 2 } });
assert.deepEqual([...Cypress.handlers.keys()], ['mountHtml', 'mount']);

globalThis.Cypress = context();
await import(`${name}/stencil`);
assert.equal(root.getActiveMountAdapter().name, 'stencil');
globalThis.Cypress = context();
require(`${name}/stencil`);
assert.equal(root.getActiveMountAdapter().name, 'stencil');
delete globalThis.Cypress;

const { metafile } = await build({
  stdin: { contents: `export { configureMount, registerMountAdapter } from '${name}';`, resolveDir: process.cwd() },
  bundle: true,
  platform: 'browser',
  write: false,
  metafile: true,
});
const inputs = Object.keys(metafile.inputs);
assert.ok(inputs.some(file => file.endsWith('/dist/mount.js')));
assert.ok(inputs.every(file => file === '<stdin>' || file.includes(`${name}/dist/core/`) || file.endsWith(`${name}/dist/mount.js`)), inputs.join('\n'));
console.log('Installed ESM/CommonJS entries, shared registry, Stencil and framework-free browser bundle verified.');
