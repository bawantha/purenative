import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { verifyRegistry } from '../verify-registry.mjs';

const bytes = Buffer.from('verified release archive');
const manifest = { package: '@example/core', version: '0.2.0-rc.2', tag: 'next', sourceCommit: 'a'.repeat(40),
  integrity: `sha512-${createHash('sha512').update(bytes).digest('base64')}` };
const metadata = () => ({ name: manifest.package, 'dist-tags': { next: manifest.version }, versions: {
  [manifest.version]: { name: manifest.package, version: manifest.version,
    dist: { integrity: manifest.integrity, tarball: 'https://registry.npmjs.org/@example/core/-/core-0.2.0-rc.2.tgz' } },
} });
const json = value => new Response(JSON.stringify(value));
function options(fetchImpl) {
  let time = 0;
  return { fetchImpl, now: () => time, sleep: async ms => { time += ms; }, timeoutMs: 50, intervalMs: 10 };
}

test('verification waits for metadata, dist-tag and downloadable archive propagation', async () => {
  const oldTag = metadata(); oldTag['dist-tags'].next = '0.1.0';
  const responses = [new Response('', { status: 404 }), json(oldTag), json(metadata()),
    new Response('', { status: 404 }), json(metadata()), new Response(bytes)];
  const result = await verifyRegistry(manifest, options(async (_url, request) => {
    assert.equal(request.method, 'GET');
    assert(responses.length > 0);
    return responses.shift();
  }));
  assert.equal(result.integrity, manifest.integrity);
  assert.equal(result.sourceCommit, manifest.sourceCommit);
  assert.equal(responses.length, 0);
});

test('verification rejects changed registry integrity and changed public archive bytes', async () => {
  const changed = metadata(); changed.versions[manifest.version].dist.integrity = 'sha512-changed';
  await assert.rejects(verifyRegistry(manifest, options(async () => json(changed))), /archive integrity differs/);
  const responses = [json(metadata()), new Response('changed bytes')];
  await assert.rejects(verifyRegistry(manifest, options(async () => responses.shift())), /archive bytes differ/);
  const prematureStable = metadata(); prematureStable['dist-tags'].latest = manifest.version;
  prematureStable.versions['0.1.0'] = { name: manifest.package, version: '0.1.0' };
  await assert.rejects(verifyRegistry(manifest, options(async () => json(prematureStable))), /displaced the stable latest tag/);
});

test('a bootstrap prerelease records npm default aliasing without calling it stable', async () => {
  const first = metadata(); first['dist-tags'].latest = manifest.version;
  const responses = [json(first), new Response(bytes)];
  const result = await verifyRegistry(manifest, options(async () => responses.shift()));
  assert.equal(result.prereleaseIsDefault, true);
  assert.deepEqual(result.distTags, { next: manifest.version, latest: manifest.version });
});

test('an accepted but unavailable upload times out without issuing another publication', async () => {
  let requests = 0;
  await assert.rejects(verifyRegistry(manifest, options(async (_url, request) => {
    requests++; assert.equal(request.method, 'GET');
    return new Response('', { status: 404 });
  })), /Retry verification; do not republish automatically/);
  assert.equal(requests, 5);
});
