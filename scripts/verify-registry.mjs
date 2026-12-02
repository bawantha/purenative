import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const fatal = message => Object.assign(new Error(message), { verificationFatal: true });

/** A successful upload receipt can precede public availability. Only GETs are retried. */
export async function verifyRegistry(manifest, {
  fetchImpl = fetch, sleep = delay, now = Date.now, timeoutMs = 600_000, intervalMs = 10_000,
} = {}) {
  const deadline = now() + timeoutMs;
  let pending = 'The version is not public yet.';
  const get = async url => {
    const response = await fetchImpl(url, {
      method: 'GET', headers: { 'Cache-Control': 'no-cache' },
      signal: AbortSignal.timeout(Math.max(1, Math.min(15_000, deadline - now()))),
    });
    if (!response.ok) {
      const message = `Public registry returned HTTP ${response.status}.`;
      if (response.status >= 400 && response.status < 500 && ![404, 429].includes(response.status)) throw fatal(message);
      throw new Error(message);
    }
    return response;
  };
  while (now() < deadline) {
    try {
      const metadata = await (await get(`https://registry.npmjs.org/${encodeURIComponent(manifest.package)}`)).json();
      const version = metadata.versions?.[manifest.version];
      if (!version || metadata['dist-tags']?.[manifest.tag] !== manifest.version) throw new Error('Version or dist-tag is still propagating.');
      const prereleaseIsDefault = manifest.tag === 'next' && metadata['dist-tags']?.latest === manifest.version;
      const hasStableVersion = Object.keys(metadata.versions).some(value => !value.split('+')[0].includes('-'));
      if (prereleaseIsDefault && hasStableVersion) throw fatal('A release candidate displaced the stable latest tag.');
      if (metadata.name !== manifest.package || version.name !== manifest.package || version.version !== manifest.version) throw fatal('Public package identity differs from the release manifest.');
      if (version.dist?.integrity !== manifest.integrity) throw fatal('Public archive integrity differs from the release manifest.');
      const url = new URL(version.dist.tarball);
      if (url.protocol !== 'https:' || url.hostname !== 'registry.npmjs.org') throw fatal('Unexpected public tarball location.');
      const bytes = Buffer.from(await (await get(url.href)).arrayBuffer());
      const integrity = `sha512-${createHash('sha512').update(bytes).digest('base64')}`;
      if (integrity !== manifest.integrity) throw fatal('Public archive bytes differ from the verified release.');
      return { package: manifest.package, version: manifest.version, tag: manifest.tag, integrity,
        distTags: metadata['dist-tags'], prereleaseIsDefault, sourceCommit: manifest.sourceCommit,
        tarball: url.href, verifiedAt: new Date(now()).toISOString() };
    } catch (error) {
      if (error?.verificationFatal) throw error;
      pending = error instanceof Error ? error.message : 'Registry request failed.';
    }
    const remaining = deadline - now();
    if (remaining > 0) await sleep(Math.min(intervalMs, remaining));
  }
  throw new Error(`Public npm availability was not verified before the deadline: ${pending} The upload may still be processing. Retry verification; do not republish automatically.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const option = process.argv.indexOf('--manifest');
  const path = option < 0 ? fileURLToPath(new URL('../work/release/manifest.json', import.meta.url)) : process.argv[option + 1];
  if (!path) throw new Error('Provide a release manifest after --manifest.');
  const manifest = JSON.parse(await readFile(path, 'utf8'));
  console.log(`Waiting for public npm availability of ${manifest.package}@${manifest.version}…`);
  const result = await verifyRegistry(manifest);
  await writeFile(resolve(dirname(path), 'registry-verification.json'), JSON.stringify(result, null, 2) + '\n');
  if (result.prereleaseIsDefault) console.warn('npm also defaults latest to this initial prerelease; stable-release approval is still outstanding.');
  console.log(`Public package, ${result.tag} tag and downloaded archive verified: ${result.package}@${result.version}.`);
}
