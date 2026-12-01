import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = `${root}work/release`;
const manifest = JSON.parse(await readFile(`${root}packages/core/package.json`, 'utf8'));
const readiness = JSON.parse(await readFile(`${root}releases/readiness.json`, 'utf8'));
assert.match(manifest.name, /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/);
assert.match(manifest.version, /^\d+\.\d+\.\d+(?:-[a-zA-Z0-9.-]+)?$/);
assert.equal(readiness.packageVersion, manifest.version, 'Release evidence must match the package version.');
const prerelease = manifest.version.includes('-');
if (!prerelease) {
  assert.equal(readiness.status, 'stable-approved', 'Stable releases require reviewed readiness evidence.');
  for (const [name, check] of Object.entries(readiness.manualChecks)) {
    assert(check.approved === true && typeof check.evidence === 'string' && check.evidence.length > 20,
      `Stable release is blocked by manual check: ${name}`);
  }
}
await rm(output, { recursive: true, force: true });
await mkdir(`${output}/input`, { recursive: true });
await mkdir(`${output}/stage`, { recursive: true });
const pack = (cwd, args) => JSON.parse(execFileSync('npm', ['pack', '--json', '--ignore-scripts', ...args], { cwd, encoding: 'utf8' }))[0];
const original = pack(root, ['--workspace=purenative', '--pack-destination', `${output}/input`]);
execFileSync('tar', ['-xzf', `${output}/input/${original.filename}`, '-C', `${output}/stage`]);
const stage = `${output}/stage/package`;
const publicManifest = JSON.parse(await readFile(`${stage}/package.json`, 'utf8'));
delete publicManifest.private;
delete publicManifest.scripts;
publicManifest.publishConfig = { access: 'public', registry: 'https://registry.npmjs.org/', tag: prerelease ? 'next' : 'latest' };
await writeFile(`${stage}/package.json`, JSON.stringify(publicManifest, null, 2) + '\n');
const packed = pack(stage, ['--pack-destination', output]);
await writeFile(`${output}/manifest.json`, JSON.stringify({
  package: manifest.name, version: manifest.version, tag: publicManifest.publishConfig.tag,
  filename: packed.filename, integrity: packed.integrity, status: readiness.status,
  pendingManualChecks: Object.entries(readiness.manualChecks).filter(([, check]) => !check.approved).map(([name]) => name),
}, null, 2) + '\n');
console.log(`Prepared ${packed.filename}; intended npm tag: ${publicManifest.publishConfig.tag}. Nothing was uploaded.`);
if (prerelease) console.log('Release candidate: manual stable-release gates are still outstanding.');
