import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const framework = process.argv[2];
const scenarioCounts = { stencil: 2, react: 4, vue: 2, svelte: 2, angular: 3, custom: 3 };
assert.ok(Object.hasOwn(scenarioCounts, framework), `Unknown example: ${framework}`);
const projectRoot = fileURLToPath(new URL(`../../examples/${framework}/`, import.meta.url));
const stem = framework === 'custom' ? 'counter' : 'button';
const steps = resolve(projectRoot, `cypress/support/step_definitions/${stem}.steps.ts`);
const messages = (await readFile(resolve(projectRoot, 'dist/cucumber-messages.ndjson'), 'utf8'))
  .trim().split('\n').map(line => JSON.parse(line));
const report = JSON.parse(await readFile(resolve(projectRoot, 'dist/cucumber-report.json'), 'utf8'));
assert.equal(report.length, 1);
assert.equal(report[0].elements.length, scenarioCounts[framework]);
for (const scenario of report[0].elements) {
  assert.ok(scenario.steps.length > 0);
  for (const step of scenario.steps) assert.equal(step.result.status, 'passed');
}

const source = await readFile(steps, 'utf8');
const declarations = [...source.matchAll(/^(?:Given|When|Then)\('([^']+)'/gm)];
const definitions = messages.filter(message => message.stepDefinition).map(message => message.stepDefinition);
assert.equal(definitions.length, declarations.length);
for (const declaration of declarations) {
  const name = declaration[1];
  const definition = definitions.find(entry => entry.pattern.source === name);
  assert.ok(definition, `Missing step definition: ${name}`);
  const { uri, location } = definition.sourceReference;
  const sourceFile = uri.startsWith('webpack://')
    ? resolve(projectRoot, `.${decodeURI(new URL(uri).pathname)}`)
    : resolve(projectRoot, 'cypress/component', uri);
  assert.equal(sourceFile, steps, `Wrong source file for ${name}`);
  assert.equal(location.line, source.slice(0, declaration.index).split('\n').length, `Wrong source line for ${name}`);
  assert.ok(location.column > 0, `Missing source column for ${name}`);
}
console.log(`${framework}: ${report[0].elements.length} Cucumber scenarios and ${definitions.length} step source locations verified.`);
