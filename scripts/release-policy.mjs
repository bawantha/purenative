import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { basename } from 'node:path';

export const requiredManualChecks = Object.freeze([
  'physicalIosAndAndroid', 'voiceOverAndTalkBack', 'largeFontsAndRtl', 'nameAndPackageOwnership',
]);

export function releasePolicy(packageJson, readiness) {
  assert.equal(packageJson.private, true, 'Keep the source package private; only a staged archive may be public.');
  assert.match(packageJson.name, /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/);
  assert.match(packageJson.version, /^\d+\.\d+\.\d+(?:-[a-zA-Z0-9.-]+)?$/);
  assert.equal(readiness.schemaVersion, 1, 'Unsupported release-readiness schema.');
  assert.equal(readiness.packageVersion, packageJson.version, 'Release evidence must match the package version.');
  const prerelease = packageJson.version.includes('-');
  assert.equal(readiness.status, prerelease ? 'release-candidate' : 'stable-approved', 'Release status must match the intended version.');
  const pendingManualChecks = [];
  for (const name of requiredManualChecks) {
    const check = readiness.manualChecks?.[name];
    assert(check && typeof check.approved === 'boolean' && typeof check.evidence === 'string' && check.evidence.length > 20,
      `Missing release evidence for manual check: ${name}`);
    if (!check.approved) pendingManualChecks.push(name);
  }
  assert(prerelease || pendingManualChecks.length === 0, `Stable release is blocked by manual checks: ${pendingManualChecks.join(', ')}`);
  return { tag: prerelease ? 'next' : 'latest', pendingManualChecks };
}

export function verifyArchive(manifest, archive, packageJson, readiness) {
  const policy = releasePolicy(packageJson, readiness);
  assert.equal(manifest.schemaVersion, 1, 'Unsupported release-manifest schema. Prepare the archive again.');
  assert.equal(manifest.package, packageJson.name);
  assert.equal(manifest.version, packageJson.version);
  assert.equal(manifest.status, readiness.status);
  assert.equal(manifest.tag, policy.tag, 'The npm tag must match the reviewed release policy.');
  assert.equal(basename(manifest.filename), manifest.filename, 'The archive must be inside the release directory.');
  assert.match(manifest.sourceCommit, /^[0-9a-f]{40}$/);
  assert.equal(typeof manifest.sourceDirty, 'boolean');
  const integrity = `sha512-${createHash('sha512').update(archive).digest('base64')}`;
  assert.equal(manifest.integrity, integrity, 'Release archive changed after preparation.');
}

export function verifyPublicationSource(manifest, { commit, dirty, githubActions = false, githubRef, githubSha }) {
  assert.equal(manifest.sourceDirty, false, 'Prepare the upload archive from committed source.');
  assert.equal(dirty, false, 'Commit source changes before uploading.');
  assert.equal(manifest.sourceCommit, commit, 'Source changed since release preparation. Prepare the archive again.');
  if (githubActions) {
    assert.equal(githubRef, 'refs/heads/main', 'CI publication is restricted to main.');
    assert.equal(manifest.sourceCommit, githubSha, 'The archive must belong to this checked workflow revision.');
  }
}
