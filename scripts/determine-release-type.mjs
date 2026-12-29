import { readFileSync } from 'node:fs';

const messages = readFileSync(0, 'utf8');
const breakingChange = /^(?:[a-z][a-z0-9-]*(?:\([^)]+\))?!:|BREAKING[ -]CHANGE:)/im;
const feature = /^feat(?:\([^)]+\))?:/im;

if (breakingChange.test(messages)) {
  process.stdout.write('major\n');
} else if (feature.test(messages)) {
  process.stdout.write('minor\n');
} else {
  process.stdout.write('patch\n');
}
