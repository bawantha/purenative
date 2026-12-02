import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { releasePolicy, requiredManualChecks, verifyArchive, verifyPublicationSource } from '../release-policy.mjs';

const sourceCommit = 'a'.repeat(40);
const packageJson = { name: '@bawantharajapaksha/purenative', version: '0.2.0-rc.2', private: true };
const evidence = approved => ({ schemaVersion: 1, packageVersion: packageJson.version, status: 'release-candidate',
  manualChecks: Object.fromEntries(requiredManualChecks.map(name => [name, { approved, evidence: 'Recorded device and release acceptance evidence.' }])) });

test('release candidates stay on next while stable checks are outstanding', () => {
  assert.equal(releasePolicy(packageJson, evidence(false)).tag, 'next');
  assert.equal(releasePolicy(packageJson, evidence(false)).pendingManualChecks.length, 4);
});

test('stable publication fails closed for unapproved or accidentally deleted gates', () => {
  const stable = { ...packageJson, version: '1.0.0' };
  const ready = { ...evidence(true), packageVersion: stable.version, status: 'stable-approved' };
  assert.equal(releasePolicy(stable, ready).tag, 'latest');
  for (const name of requiredManualChecks) {
    const missing = structuredClone(ready);
    delete missing.manualChecks[name];
    assert.throws(() => releasePolicy(stable, missing), /Missing release evidence/);
    const pending = structuredClone(ready);
    pending.manualChecks[name].approved = false;
    assert.throws(() => releasePolicy(stable, pending), /Stable release is blocked/);
  }
});

test('readiness cannot be reused for a different version or nonprivate source package', () => {
  assert.throws(() => releasePolicy({ ...packageJson, version: '0.2.0-rc.3' }, evidence(false)), /match the package version/);
  assert.throws(() => releasePolicy({ ...packageJson, private: false }, evidence(false)), /source package private/);
});

test('archive verification rejects changed bytes and a prerelease latest tag', () => {
  const archive = Buffer.from('example archive');
  const manifest = { schemaVersion: 1, package: packageJson.name, version: packageJson.version, status: 'release-candidate',
    tag: 'next', filename: 'bawantharajapaksha-purenative-0.2.0-rc.2.tgz', sourceCommit, sourceDirty: false,
    integrity: `sha512-${createHash('sha512').update(archive).digest('base64')}` };
  verifyArchive(manifest, archive, packageJson, evidence(false));
  assert.throws(() => verifyArchive(manifest, Buffer.from('modified archive'), packageJson, evidence(false)), /archive changed/);
  assert.throws(() => verifyArchive({ ...manifest, tag: 'latest' }, archive, packageJson, evidence(false)), /npm tag/);
});

test('actual uploads require clean matching source and the checked main revision in CI', () => {
  const manifest = { sourceCommit, sourceDirty: false };
  const source = { commit: sourceCommit, dirty: false, githubActions: true, githubRef: 'refs/heads/main', githubSha: sourceCommit };
  verifyPublicationSource(manifest, source);
  assert.throws(() => verifyPublicationSource({ ...manifest, sourceDirty: true }, source), /committed source/);
  assert.throws(() => verifyPublicationSource(manifest, { ...source, dirty: true }), /Commit source changes/);
  assert.throws(() => verifyPublicationSource(manifest, { ...source, commit: 'b'.repeat(40) }), /Source changed/);
  assert.throws(() => verifyPublicationSource(manifest, { ...source, githubRef: 'refs/heads/other' }), /restricted to main/);
  assert.throws(() => verifyPublicationSource(manifest, { ...source, githubSha: 'b'.repeat(40) }), /checked workflow revision/);
});
