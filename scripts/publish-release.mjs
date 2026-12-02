import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyArchive, verifyPublicationSource } from './release-policy.mjs';
import { verifyRegistry } from './verify-registry.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const manifest = JSON.parse(await readFile(`${root}work/release/manifest.json`, 'utf8'));
if (typeof manifest.filename !== 'string' || basename(manifest.filename) !== manifest.filename) throw new Error('Invalid release archive filename.');
const tarball = resolve(root, 'work/release', manifest.filename);
const packageJson = JSON.parse(await readFile(`${root}packages/core/package.json`, 'utf8'));
const readiness = JSON.parse(await readFile(`${root}releases/readiness.json`, 'utf8'));
verifyArchive(manifest, await readFile(tarball), packageJson, readiness);
const publish = process.argv.includes('--publish');
if (publish) {
  const git = args => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
  verifyPublicationSource(manifest, {
    commit: git(['rev-parse', 'HEAD']), dirty: git(['status', '--porcelain', '--untracked-files=normal']) !== '',
    githubActions: process.env.GITHUB_ACTIONS === 'true', githubRef: process.env.GITHUB_REF, githubSha: process.env.GITHUB_SHA,
  });
}
const args = ['publish', tarball, '--ignore-scripts', '--access', 'public', '--tag', manifest.tag];
if (!publish) args.push('--dry-run');
else if (process.env.GITHUB_ACTIONS === 'true') args.push('--provenance');
execFileSync('npm', args, { cwd: root, stdio: 'inherit' });
if (publish) {
  console.log('npm accepted the upload. Waiting for public availability and archive verification…');
  const result = await verifyRegistry(manifest);
  await writeFile(`${root}work/release/registry-verification.json`, JSON.stringify(result, null, 2) + '\n');
  if (result.prereleaseIsDefault) console.warn('npm also defaults latest to this initial prerelease; stable-release approval is still outstanding.');
  console.log(`Published and verified ${manifest.package}@${manifest.version} on ${manifest.tag}.`);
} else console.log('Dry run completed. Nothing was uploaded.');
