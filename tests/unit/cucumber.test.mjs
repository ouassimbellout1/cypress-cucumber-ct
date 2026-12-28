import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import { createCucumberFeaturePlugin } from '@wassert/cypress-cucumber-ct/cucumber';
import { createCucumberFeaturePlugin as rootPlugin } from '@wassert/cypress-cucumber-ct';

function config(projectRoot) {
  return {
    projectRoot,
    testingType: 'component',
    specPattern: 'cypress/component/**/*.feature',
    excludeSpecPattern: [],
    reporter: 'spec',
    isTextTerminal: true,
    expose: {},
    env: {},
  };
}

test('dedicated Cucumber entry preserves root imports and ignores non-feature files', async () => {
  assert.equal(rootPlugin, createCucumberFeaturePlugin);
  const require = createRequire(import.meta.url);
  const cjs = require('@wassert/cypress-cucumber-ct/cucumber');
  assert.equal(typeof cjs.createCucumberFeaturePlugin, 'function');
  assert.equal(typeof require('@wassert/cypress-cucumber-ct').createCucumberFeaturePlugin, 'function');
  const { build } = await import('esbuild');
  const { metafile } = await build({ entryPoints: ['src/cucumber/feature-plugin.ts'], bundle: true, platform: 'node', packages: 'external', write: false, metafile: true });
  assert.deepEqual(Object.keys(metafile.inputs), ['src/cucumber/feature-plugin.ts']);
  const plugin = createCucumberFeaturePlugin(config(process.cwd()));
  assert.equal(plugin.name, 'cypress-cucumber-feature');
  assert.equal(plugin.enforce, 'pre');
  for (const id of ['component.ts', 'component.tsx', 'component.vue?raw', 'component.svelte', 'style.css']) {
    assert.equal(await plugin.transform('unchanged', id), null);
  }
});

test('transforms a real feature with a query suffix and provides step source maps', async () => {
  const projectRoot = resolve('tests/integration/html');
  const feature = join(projectRoot, 'cypress/component/button.feature');
  const result = await createCucumberFeaturePlugin(config(projectRoot)).transform('', `${feature}?import`);
  assert.match(result.code, /Native HTML button/);
  const map = JSON.parse(result.map);
  assert.equal(map.version, 3);
  assert.ok(map.sources.some(source => source.endsWith('button.feature')));
  const step = map.sources.findIndex(source => source.endsWith('button.steps.ts'));
  assert.ok(step >= 0, 'Expected original step definitions in the source map');
  assert.match(map.sourcesContent[step], /the button is mounted/);
  assert.ok(map.mappings.length > 0);
});

test('leaves framework runtimes and single-file components for Vite to resolve', async (t) => {
  const projectRoot = await mkdtemp(join(tmpdir(), 'cucumber-externals-'));
  t.after(() => rm(projectRoot, { recursive: true, force: true }));
  const feature = join(projectRoot, 'mount.feature');
  const imports = [
    'react', 'react/jsx-runtime', 'react-dom/client',
    'vue', '@vue/runtime-core', 'svelte', 'svelte/internal/client',
    './Button.vue', '@components/Button.svelte',
  ];
  await writeFile(feature, 'Feature: External dependencies\n  Scenario: Mount\n    Given the component is mounted\n');
  // These modules need not be installed: esbuild must preserve the imports for Vite.
  await writeFile(join(projectRoot, 'mount.ts'), imports.map(specifier => `import ${JSON.stringify(specifier)};`).join('\n'));
  const result = await createCucumberFeaturePlugin({ ...config(projectRoot), specPattern: '*.feature', expose: { stepDefinitions: 'mount.ts' } }).transform('', feature);
  for (const specifier of imports) {
    assert.ok(result.code.includes(`import ${JSON.stringify(specifier)};`), `Missing external import ${specifier}`);
  }
});

test('dev middleware sends feature source-map lookups through Vite and preserves other requests', () => {
  const plugin = createCucumberFeaturePlugin(config(process.cwd()));
  let middleware;
  plugin.configureServer({ middlewares: { use: handler => { middleware = handler; } } });
  const cases = [
    ['GET', '/@fs/project/button.feature', '/@fs/project/button.feature?import'],
    ['GET', '/button.feature?t=123', '/button.feature?t=123&import'],
    ['GET', '/button.feature?import', '/button.feature?import'],
    ['GET', '/button.feature?raw', '/button.feature?raw'],
    ['GET', '/button.feature?url', '/button.feature?url'],
    ['GET', '/component.ts', '/component.ts'],
    ['POST', '/button.feature', '/button.feature'],
  ];
  for (const [method, url, expected] of cases) {
    const request = { method, url };
    let continued = false;
    middleware(request, {}, () => { continued = true; });
    assert.equal(request.url, expected);
    assert.equal(continued, true);
  }
});
