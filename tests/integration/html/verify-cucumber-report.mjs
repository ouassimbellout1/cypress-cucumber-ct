import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('./', import.meta.url));
const feature = resolve(projectRoot, 'cypress/component/button.feature');
const steps = resolve(projectRoot, 'cypress/support/step_definitions/button.steps.ts');
const messages = (await readFile(resolve(projectRoot, 'dist/cucumber-messages.ndjson'), 'utf8'))
  .trim().split('\n').map(line => JSON.parse(line));
const report = JSON.parse(await readFile(resolve(projectRoot, 'dist/cucumber-report.json'), 'utf8'));

assert.equal(report.length, 1);
assert.equal(report[0].name, 'Native HTML button');
assert.equal(report[0].elements.length, 2);
for (const scenario of report[0].elements) {
  assert.equal(scenario.steps.length, 3);
  for (const step of scenario.steps) assert.equal(step.result.status, 'passed');
}

const definitions = messages.filter(message => message.stepDefinition).map(message => message.stepDefinition);
const source = await readFile(steps, 'utf8');
const declarations = [...source.matchAll(/^(?:Given|When|Then)\('([^']+)'/gm)];
assert.equal(definitions.length, declarations.length);
for (const declaration of declarations) {
  const name = declaration[1];
  const expectedLine = source.slice(0, declaration.index).split('\n').length;
  const definition = definitions.find(entry => entry.pattern.source === name);
  assert.ok(definition, `Missing step definition: ${name}`);
  const { uri, location } = definition.sourceReference;
  assert.equal(resolve(dirname(feature), uri), steps, `Wrong source file for ${name}`);
  assert.equal(location.line, expectedLine, `Wrong source line for ${name}`);
  assert.ok(location.column > 0, `Missing source column for ${name}`);
}

console.log(`Cucumber reports verified: ${report[0].elements.length} scenarios, ${definitions.length} step definition source locations.`);
