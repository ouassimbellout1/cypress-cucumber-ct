import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { MountRegistry } from '../../dist/core/mount-registry.js';
import { installMount } from '../../dist/core/mount-command.js';
import {
  configureMount, getActiveMountAdapter, registerMount, registerMountAdapter,
} from '../../dist/mount.js';

function createContext() {
  const handlers = new Map();
  const listeners = new Map();
  return {
    handlers,
    listeners,
    Commands: {
      add(name, handler) {
        assert.equal(handlers.has(name), false, `Duplicate Cypress command: ${name}`);
        handlers.set(name, handler);
      },
    },
    on(event, handler) {
      assert.equal(listeners.has(event), false, `Duplicate Cypress listener: ${event}`);
      listeners.set(event, handler);
    },
  };
}

function mockCypress(t) {
  const context = createContext();
  const element = {
    innerHTML: 'previous',
    replaceChildren() { this.innerHTML = ''; },
  };
  const root = [element];
  globalThis.Cypress = context;
  globalThis.cy = { get(selector) {
    assert.equal(selector, '[data-cy-root]');
    return { should(assertion, length) {
      assert.equal(assertion, 'have.length');
      assert.equal(root.length, length);
      return { then: callback => callback(root) };
    } };
  } };
  t.after(() => { delete globalThis.Cypress; delete globalThis.cy; });
  return { ...context, element, root };
}

test('resolve HTML, automatic and explicit selections, including named custom adapters', () => {
  const registry = new MountRegistry();
  assert.equal(registry.resolve('auto'), undefined);
  const custom = { name: 'design-system', mount() {} };
  registry.register(custom);
  assert.equal(registry.resolve('auto'), custom);
  registry.register({ name: 'second', mount() {} });
  assert.throws(() => registry.resolve('auto'), /design-system, second/);
  assert.equal(registry.resolve('design-system'), custom);
  assert.equal(registry.resolve('html'), undefined);
  assert.throws(() => registry.resolve('missing'), /Register mount adapter "missing"/);
});

test('reject duplicate and unusable registrations', () => {
  const r = new MountRegistry();
  const adapter = { name: 'custom', mount() {} };
  r.register(adapter);
  assert.throws(() => r.register(adapter), /already registered/);
  for (const name of ['', ' ', 'html', 'auto', ' custom', 12, undefined]) {
    assert.throws(() => r.register({ ...adapter, name }), /adapter name/);
  }
  assert.throws(() => r.register(null), /adapter name/);
  assert.throws(() => r.register({ name: 'invalid' }), /mount function/);
});

test('install once per context and dispatch arguments and result unchanged', () => {
  const context = createContext();
  const engine = installMount(context);
  assert.equal(installMount(context), engine);
  assert.equal(context.handlers.size, 2);
  assert.equal(context.listeners.size, 1);
  const received = [];
  const result = {};
  const adapter = { name: 'custom', mount(...args) {
    assert.equal(this, adapter);
    received.push(...args);
    return result;
  } };
  engine.registry.register(adapter);
  const options = { props: {} };
  assert.equal(context.handlers.get('mount')('template', options, 3), result);
  assert.deepEqual(received, ['template', options, 3]);
  const next = installMount(createContext());
  assert.equal(next.getActiveAdapter().name, 'html');
});

test('public APIs select HTML, forward named adapters, and validate configuration', (t) => {
  const { handlers, root } = mockCypress(t);
  configureMount();
  assert.equal(getActiveMountAdapter().name, 'html');
  assert.equal(handlers.get('mount')('<button>Save</button>'), root);
  const custom = { name: 'design-system', mount: (component, options) => [component, options] };
  registerMountAdapter(custom);
  assert.equal(getActiveMountAdapter(), custom);
  assert.deepEqual(handlers.get('mount')('string component', { log: false }), ['string component', { log: false }]);
  registerMountAdapter({ name: 'another', mount() {} });
  assert.throws(getActiveMountAdapter, /configureMount.*another, design-system/);
  configureMount({ framework: 'design-system' });
  assert.equal(getActiveMountAdapter(), custom);
  for (const framework of ['', ' html', null, 12]) {
    assert.throws(() => configureMount({ framework }), /Set framework/);
    assert.equal(getActiveMountAdapter(), custom);
  }
  for (const config of [null, 12, 'html', []]) {
    assert.throws(() => configureMount(config), /Pass a mount configuration object/);
    assert.equal(getActiveMountAdapter(), custom);
  }
  configureMount({ framework: 'later' });
  assert.throws(getActiveMountAdapter, /Register mount adapter "later"/);
  const later = { name: 'later', mount() {} };
  registerMountAdapter(later);
  assert.equal(getActiveMountAdapter(), later);
  configureMount({ framework: 'html' });
  assert.equal(getActiveMountAdapter().name, 'html');
});

test('HTML replaces previous markup, cleans up once before the next test and leaves framework DOM alone', (t) => {
  const { handlers, listeners, element, root } = mockCypress(t);
  configureMount();
  const mount = handlers.get('mount');
  assert.equal(mount('<button>First</button>'), root);
  assert.equal(mount('<button>Second</button>'), root);
  assert.equal(element.innerHTML, '<button>Second</button>');
  assert.throws(() => mount({}), /HTML string/);
  listeners.get('test:before:run')();
  assert.equal(element.innerHTML, '');
  mount('<button>HTML</button>');
  registerMountAdapter({ name: 'custom', mount() {
    assert.equal(element.innerHTML, '');
    element.innerHTML = 'framework-owned';
  } });
  mount({});
  listeners.get('test:before:run')();
  assert.equal(element.innerHTML, 'framework-owned');
  assert.equal(handlers.get('mountHtml')('<button>Raw</button>'), root);
  listeners.get('test:before:run')();
  assert.equal(element.innerHTML, '');
});

test('ESM and CommonJS registrations share commands and preserve legacy context', (t) => {
  const { handlers, root, element, listeners } = mockCypress(t);
  registerMount();
  const mount = handlers.get('mount');
  assert.equal(mount('<button/>'), root);
  assert.equal(element.innerHTML, '<button/>');
  const require = createRequire(import.meta.url);
  const commonjs = require('../../dist/mount.cjs');
  commonjs.registerMount(function (...args) { return [this, ...args]; });
  const context = {};
  assert.deepEqual(mount.call(context, 'text', 1, 2), [context, 'text', 1, 2]);
  assert.equal(getActiveMountAdapter().name, 'legacy');
  registerMount();
  assert.equal(mount('replacement'), root);
  assert.equal(element.innerHTML, 'replacement');
  const adapter = { name: 'shared', mount: value => value };
  commonjs.registerMountAdapter(adapter);
  configureMount();
  assert.equal(commonjs.getActiveMountAdapter(), adapter);
  assert.equal(mount(42), 42);
  assert.equal(listeners.size, 1);
});

test('package root exposes the Core in Node and bundles only Core modules in a browser', async (t) => {
  const { handlers } = mockCypress(t);
  const esm = await import('@wassert/cypress-cucumber-ct');
  const cjs = createRequire(import.meta.url)('@wassert/cypress-cucumber-ct');
  assert.equal(typeof esm.createCucumberFeaturePlugin, 'function');
  assert.equal(typeof cjs.createCucumberFeaturePlugin, 'function');
  esm.configureMount();
  const adapter = { name: 'root', mount: value => value };
  cjs.registerMountAdapter(adapter);
  assert.equal(getActiveMountAdapter(), adapter);
  assert.equal(handlers.get('mount')(123), 123);

  const { build } = await import('esbuild');
  const { metafile } = await build({
    stdin: { contents: "export { configureMount, registerMountAdapter, getActiveMountAdapter } from '@wassert/cypress-cucumber-ct'", resolveDir: process.cwd() },
    platform: 'browser', bundle: true, write: false, metafile: true,
  });
  const files = Object.keys(metafile.inputs);
  assert.ok(files.includes('dist/mount.js'));
  assert.ok(files.every(file => file === '<stdin>' || file === 'dist/mount.js' || file.startsWith('dist/core/')), files.join('\n'));
});

for (const framework of ['react', 'vue', 'svelte']) {
  const title = framework[0].toUpperCase() + framework.slice(1);
  test(`${framework} named adapter forwards arguments and selects automatically`, async (t) => {
    const { handlers } = mockCypress(t);
    const module = await import(`@wassert/cypress-cucumber-ct/${framework}`);
    const renderer = (...args) => args;
    module[`register${title}Adapter`](renderer);
    assert.equal(getActiveMountAdapter().name, framework);
    assert.equal(getActiveMountAdapter().mount, renderer);
    const component = framework === 'react' ? 'React text' : {};
    const options = { log: false, props: { initial: 4 } };
    assert.deepEqual(handlers.get('mount')(component, options, 'key'), [component, options, 'key']);
    assert.throws(() => module[`register${title}Adapter`](renderer), /already registered/);
    configureMount({ framework });
    assert.equal(getActiveMountAdapter().name, framework);
    assert.equal(handlers.size, 2);
  });

  test(`${framework} legacy helper registers by name and preserves HTML routing`, async (t) => {
    const { handlers, root, element } = mockCypress(t);
    globalThis.cy.mountHtml = html => handlers.get('mountHtml')(html);
    const module = createRequire(import.meta.url)(`@wassert/cypress-cucumber-ct/${framework}`);
    const renderer = (...args) => args;
    registerMountAdapter({ name: 'other', mount() {} });
    module[`register${title}Mount`](renderer);
    assert.equal(getActiveMountAdapter().name, framework);
    assert.equal(handlers.get('mount')('<button>Legacy</button>'), root);
    assert.equal(element.innerHTML, '<button>Legacy</button>');
    const component = {};
    const options = { props: {} };
    assert.deepEqual(handlers.get('mount')(component, options), [component, options]);
    assert.equal(element.innerHTML, '');
    assert.equal(handlers.size, 2);
  });
}

test('Stencil side-effect entry registers a named HTML adapter', async (t) => {
  const { handlers, root, element, listeners } = mockCypress(t);
  globalThis.cy.mountHtml = html => handlers.get('mountHtml')(html);
  await import('@wassert/cypress-cucumber-ct/stencil');
  assert.equal(getActiveMountAdapter().name, 'stencil');
  assert.equal(handlers.get('mount')('<button-component></button-component>'), root);
  assert.equal(element.innerHTML, '<button-component></button-component>');
  listeners.get('test:before:run')();
  assert.equal(element.innerHTML, '');
  configureMount({ framework: 'stencil' });
  assert.equal(getActiveMountAdapter().name, 'stencil');
  assert.equal(handlers.size, 2);
});

test('mixed framework helpers share the same resolver and respect a previously forced selection', async (t) => {
  const { handlers, root } = mockCypress(t);
  const { registerReactAdapter } = await import('@wassert/cypress-cucumber-ct/react');
  const { registerVueAdapter } = await import('@wassert/cypress-cucumber-ct/vue');
  const { registerSvelteAdapter } = createRequire(import.meta.url)('@wassert/cypress-cucumber-ct/svelte');
  const render = framework => (...args) => ({ framework, args });
  configureMount({ framework: 'vue' });
  assert.throws(getActiveMountAdapter, /Register mount adapter "vue".*Registered adapters: \(none\)/);
  registerSvelteAdapter(render('svelte'));
  registerReactAdapter(render('react'));
  assert.throws(() => handlers.get('mount')('component'), /Register mount adapter "vue".*react, svelte/);
  registerVueAdapter(render('vue'));
  const component = {};
  const options = { props: { initial: 4 } };
  assert.deepEqual(handlers.get('mount')(component, options), { framework: 'vue', args: [component, options] });
  configureMount();
  assert.throws(getActiveMountAdapter, /Registered adapters: react, svelte, vue/);
  assert.throws(() => handlers.get('mount')(component), /Select a mount adapter explicitly/);
  assert.equal(handlers.get('mountHtml')('<p>Explicit HTML</p>'), root);
  configureMount({ framework: 'react' });
  assert.deepEqual(handlers.get('mount')('React text'), { framework: 'react', args: ['React text'] });
  configureMount({ framework: 'svelte' });
  assert.deepEqual(handlers.get('mount')(component), { framework: 'svelte', args: [component] });
  configureMount({ framework: 'html' });
  assert.equal(handlers.get('mount')('<p>Native HTML</p>'), root);
});

test('Angular adapter registers by name and passes template strings and native options unchanged', async (t) => {
  const { handlers } = mockCypress(t);
  const { registerAngularAdapter } = await import('@wassert/cypress-cucumber-ct/angular');
  const renderer = (...args) => args;
  registerAngularAdapter(renderer);
  assert.equal(getActiveMountAdapter().name, 'angular');
  assert.equal(getActiveMountAdapter().mount, renderer);
  const options = { providers: [], imports: [], componentProperties: { initial: 4 } };
  const template = '<example-button [initial]="4"></example-button>';
  assert.deepEqual(handlers.get('mount')(template, options), [template, options]);
  const cjs = createRequire(import.meta.url)('@wassert/cypress-cucumber-ct/angular');
  assert.throws(() => cjs.registerAngularAdapter(renderer), /already registered/);
  configureMount({ framework: 'angular' });
  assert.equal(getActiveMountAdapter().name, 'angular');
  assert.equal(handlers.size, 2);
});
