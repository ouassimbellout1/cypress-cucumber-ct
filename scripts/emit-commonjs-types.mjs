import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));

// TypeScript emits ESM declarations for src/*.ts under the package's
// "type": "module". The CommonJS bundles need an equivalent .d.cts graph
// so Node16/NodeNext consumers can resolve their require branch correctly.
for (const file of readdirSync(dist, { recursive: true }).filter(path => path.endsWith('.d.ts'))) {
  const source = readFileSync(join(dist, file), 'utf8');
  const commonjs = source
    // Relative references must resolve to the corresponding CommonJS types.
    .replace(/(['"])(\.{1,2}\/[^'"]+)\.js\1/g, '$1$2.cjs$1')
    // External type-only imports must use the dependency's ESM type surface.
    .replace(/^(import type [^;]+ from ['"][^.'"][^'"]*['"]);$/gm, '$1 with { "resolution-mode": "import" };');
  writeFileSync(join(dist, file.replace(/\.d\.ts$/, '.d.cts')), commonjs);
}
