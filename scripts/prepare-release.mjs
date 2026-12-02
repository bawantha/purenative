import { execFileSync } from 'node:child_process';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { releasePolicy } from './release-policy.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = `${root}work/release`;
const manifest = JSON.parse(await readFile(`${root}packages/core/package.json`, 'utf8'));
const readiness = JSON.parse(await readFile(`${root}releases/readiness.json`, 'utf8'));
const policy = releasePolicy(manifest, readiness);
execFileSync('npm', ['run', 'build'], { cwd: root, stdio: 'inherit' });
const git = args => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
const sourceCommit = git(['rev-parse', 'HEAD']);
const sourceDirty = git(['status', '--porcelain', '--untracked-files=normal']) !== '';
await rm(output, { recursive: true, force: true });
await mkdir(`${output}/input`, { recursive: true });
await mkdir(`${output}/stage`, { recursive: true });
const pack = (cwd, args) => JSON.parse(execFileSync('npm', ['pack', '--json', '--ignore-scripts', ...args], { cwd, encoding: 'utf8' }))[0];
const original = pack(root, ['--workspace=./packages/core', '--pack-destination', `${output}/input`]);
execFileSync('tar', ['-xzf', `${output}/input/${original.filename}`, '-C', `${output}/stage`]);
const stage = `${output}/stage/package`;
const publicManifest = JSON.parse(await readFile(`${stage}/package.json`, 'utf8'));
delete publicManifest.private;
delete publicManifest.scripts;
publicManifest.publishConfig = { access: 'public', registry: 'https://registry.npmjs.org/', tag: policy.tag };
await writeFile(`${stage}/package.json`, JSON.stringify(publicManifest, null, 2) + '\n');
const packed = pack(stage, ['--pack-destination', output]);
await writeFile(`${output}/manifest.json`, JSON.stringify({
  schemaVersion: 1, package: manifest.name, version: manifest.version, tag: policy.tag,
  filename: packed.filename, integrity: packed.integrity, status: readiness.status,
  sourceCommit, sourceDirty, pendingManualChecks: policy.pendingManualChecks,
}, null, 2) + '\n');
console.log(`Prepared ${packed.filename}; intended npm tag: ${publicManifest.publishConfig.tag}. Nothing was uploaded.`);
if (policy.tag === 'next') console.log('Release candidate: manual stable-release gates are still outstanding.');
if (sourceDirty) console.log('Source has uncommitted changes. Dry runs are allowed; actual publication requires a fresh archive from committed source.');
