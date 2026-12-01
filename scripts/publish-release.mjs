import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const manifest = JSON.parse(await readFile(`${root}work/release/manifest.json`, 'utf8'));
assert.equal(basename(manifest.filename), manifest.filename);
assert(['next', 'latest'].includes(manifest.tag));
assert.equal(manifest.version.includes('-'), manifest.tag === 'next', 'Prerelease versions must use the next tag.');
const tarball = resolve(root, 'work/release', manifest.filename);
const integrity = `sha512-${createHash('sha512').update(await readFile(tarball)).digest('base64')}`;
assert.equal(integrity, manifest.integrity, 'Release archive changed after preparation.');
const publish = process.argv.includes('--publish');
if (publish && process.env.GITHUB_ACTIONS === 'true') {
  assert.equal(process.env.GITHUB_REF, 'refs/heads/main', 'CI publication is restricted to main.');
}
const args = ['publish', tarball, '--ignore-scripts', '--access', 'public', '--tag', manifest.tag];
if (!publish) args.push('--dry-run');
else if (process.env.GITHUB_ACTIONS === 'true') args.push('--provenance');
execFileSync('npm', args, { cwd: root, stdio: 'inherit' });
console.log(publish ? `Published ${manifest.package}@${manifest.version} to ${manifest.tag}.` : 'Dry run completed. Nothing was uploaded.');
