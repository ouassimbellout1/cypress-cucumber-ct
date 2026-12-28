import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));
const npmCli = process.env.npm_execpath;
assert.ok(npmCli, 'Run npm run test:package to use the current npm CLI.');

function npm(args, cwd, capture = false) {
  return execFileSync(process.execPath, [npmCli, ...args], {
    cwd,
    env: { ...process.env, CYPRESS_INSTALL_BINARY: '0' },
    encoding: 'utf8',
    stdio: ['ignore', capture ? 'pipe' : 'inherit', 'inherit'],
  });
}

function exportPaths(value) {
  return typeof value === 'string' ? [value] : Object.values(value).flatMap(exportPaths);
}

const metadata = JSON.parse(npm(['pack', '--json'], root, true));
// npm versions return either an array or an object keyed by package name.
const pack = Array.isArray(metadata) ? metadata[0] : metadata[manifest.name];
assert.equal(pack.version, manifest.version);
const files = new Set(pack.files.map(file => file.path));
for (const path of [...exportPaths(manifest.exports), manifest.main, manifest.module, manifest.types, 'README.md', 'CHANGELOG.md', 'LICENSE', 'docs/architecture.md', 'docs/api.md', 'docs/adapters.md', 'docs/migration.md', 'docs/validation.md']) {
  assert.ok(files.has(path.replace(/^\.\//, '')), `Missing from archive: ${path}`);
}
assert.ok([...files].every(path => path.startsWith('dist/') || path.startsWith('docs/') || ['README.md', 'CHANGELOG.md', 'LICENSE', 'package.json'].includes(path)), 'Unexpected files in package');
console.log(`Packed ${pack.filename}: ${files.size} files (${pack.size} bytes).`);

const consumer = mkdtempSync(join(tmpdir(), 'universal-mount-consumer-'));
try {
  cpSync(join(root, 'tests/package/consumer'), consumer, { recursive: true });
  const dependencies = Object.fromEntries(Object.keys(manifest.peerDependencies).map(name => [name, lock.packages[`node_modules/${name}`].version]));
  writeFileSync(join(consumer, 'package.json'), JSON.stringify({
    name: 'universal-mount-consumer', private: true, type: 'module',
    devDependencies: {
      ...dependencies,
      [manifest.name]: `file:${resolve(root, pack.filename)}`,
      typescript: '5.9.3',
      '@types/node': lock.packages['node_modules/@types/node'].version,
    },
  }, null, 2));
  npm(['install', '--ignore-scripts', '--prefer-offline', '--no-audit', '--no-fund'], consumer);
  execFileSync(process.execPath, ['runtime.mjs'], { cwd: consumer, stdio: 'inherit' });
  const tsc = join(consumer, 'node_modules/typescript/bin/tsc');
  for (const tsconfig of ['tsconfig.json', 'tsconfig.browser.json', 'tsconfig.adapters.json']) {
    execFileSync(process.execPath, [tsc, '-p', tsconfig], { cwd: consumer, stdio: 'inherit' });
  }
  console.log('Published consumer declarations verified with TypeScript 5.9.3 (Node16 ESM/CommonJS and browser bundler).');
} finally {
  rmSync(consumer, { recursive: true, force: true });
}
