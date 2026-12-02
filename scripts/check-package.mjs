import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

const packageRoot = new URL('../packages/core/', import.meta.url);
const manifest = JSON.parse(await readFile(new URL('package.json', packageRoot), 'utf8'));
assert.equal(manifest.private, true, 'Keep the package private until name/release review.');
assert.equal(manifest.sideEffects, false);
assert.equal(manifest.peerDependencies.react, '^19.3.0');
assert.equal(manifest.peerDependencies['react-native'], '^0.88.0');
assert.equal(manifest.dependencies, undefined, 'React and RN must remain external peers.');

const output = execFileSync('npm', [
  'pack', '--dry-run', '--json', '--ignore-scripts', '--workspace=./packages/core',
], { encoding: 'utf8' });
const [tarball] = JSON.parse(output);
const files = new Set(tarball.files.map(file => file.path));
for (const path of ['dist/index.js', 'dist/index.cjs', 'dist/index.d.ts', 'dist/index.d.cts', 'src/index.ts', 'README.md', 'LICENSE']) {
  assert(files.has(path), `Package is missing ${path}`);
}
assert(![...files].some(path => /(^|\/)(tests|node_modules)\//.test(path)));

const esm = await readFile(new URL('dist/index.js', packageRoot), 'utf8');
const cjs = await readFile(new URL('dist/index.cjs', packageRoot), 'utf8');
assert.match(esm, /from ["']react["']/);
assert.match(esm, /from ["']react-native["']/);
assert.match(cjs, /require\(["']react["']\)/);
assert.match(cjs, /require\(["']react-native["']\)/);
const require = createRequire(import.meta.url);
assert(require.resolve(manifest.name).endsWith('/dist/index.cjs'));
assert(import.meta.resolve(manifest.name).endsWith('/dist/index.js'));
const exampleRequire = createRequire(new URL('../apps/example/package.json', import.meta.url));
const libraryRequire = createRequire(new URL('../packages/core/package.json', import.meta.url));
for (const peer of ['react', 'react-native']) {
  assert.equal(exampleRequire.resolve(peer), libraryRequire.resolve(peer),
    `The demo and library must resolve a single ${peer} instance.`);
}
// Resolve the actual package exports without the workspace's source path alias.
// NodeNext chooses .d.ts for ESM and .d.cts for the CommonJS consumer.
execFileSync(process.execPath, [
  'node_modules/typescript/bin/tsc', '--ignoreConfig', '--noEmit', '--strict', '--skipLibCheck',
  '--target', 'ES2022', '--module', 'NodeNext', '--moduleResolution', 'NodeNext',
  'scripts/fixtures/consumer.mts', 'scripts/fixtures/consumer.cts',
], { stdio: 'inherit' });
console.log(`Package check passed: ${files.size} files; ESM, CommonJS, types, source and MIT license present. No archive was published.`);
