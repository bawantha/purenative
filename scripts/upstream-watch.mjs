import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

export const sources = Object.freeze([
  { id: 'compose', name: 'Compose UI', url: 'https://dl.google.com/dl/android/maven2/androidx/compose/ui/ui/maven-metadata.xml', reference: 'https://developer.android.com/jetpack/androidx/releases/compose-ui' },
  { id: 'swiftui', name: 'SwiftUI updates', url: 'https://developer.apple.com/tutorials/data/documentation/updates/swiftui.json', reference: 'https://developer.apple.com/documentation/updates/swiftui' },
  { id: 'flutter', name: 'Flutter migration documentation', url: 'https://docs.flutter.dev/release/breaking-changes', reference: 'https://docs.flutter.dev/release/breaking-changes' },
]);

function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
  return value;
}
const hash = value => createHash('sha256').update(typeof value === 'string' ? value : JSON.stringify(canonical(value))).digest('hex').slice(0, 20);

export function parseSource(id, raw) {
  if (id === 'compose') {
    const versions = [...raw.matchAll(/<version>(\d+\.\d+\.\d+)<\/version>/g)].map(match => match[1]);
    versions.sort((a, b) => { const aa = a.split('.').map(Number), bb = b.split('.').map(Number); return aa[0] - bb[0] || aa[1] - bb[1] || aa[2] - bb[2]; });
    if (!versions.length) throw new Error('Compose feed contained no stable versions.');
    return { identifier: versions.at(-1), description: `Stable Compose UI ${versions.at(-1)} is present in the official Maven metadata.` };
  }
  if (id === 'swiftui') {
    const data = JSON.parse(raw);
    if (!Array.isArray(data.primaryContentSections) || !data.primaryContentSections.length) throw new Error('SwiftUI feed contained no documentation sections.');
    return { identifier: hash(data.primaryContentSections), description: 'The official SwiftUI documentation content changed. Review the update sections and platform availability.' };
  }
  if (id === 'flutter') {
    const main = raw.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
    if (!main) throw new Error('Flutter page contained no main documentation content.');
    const text = main.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    if (text.length < 100 || !/breaking|migration/i.test(text)) throw new Error('Flutter migration content could not be validated.');
    return { identifier: hash(text), description: 'The official Flutter breaking-change/migration documentation changed. Check which changes apply to a React Native syntax layer.' };
  }
  throw new Error(`Unknown upstream source: ${id}`);
}

export function issueFor(source, change) {
  const marker = `<!-- purenative-upstream:${source.id}:${change.identifier} -->`;
  return {
    marker,
    title: `[upstream:${source.id}] Review ${source.name}: ${change.identifier}`,
    body: `${marker}\n\n${change.description}\n\nOfficial source: [${source.name}](${source.reference})\n\n` +
      'Review this change against PureNative’s React Native behavior contract:\n\n' +
      '- Identify the user benefit, or mark the change as not applicable.\n' +
      '- Check React Native support, minimum platform versions and accessibility.\n' +
      '- Describe any proposed API, compatibility impact and required native tests.\n' +
      '- Open a reviewed implementation PR only if useful; do not silently change existing semantics.\n\n' +
      'This watcher records upstream changes. It does not implement features, merge code or publish packages.\n',
  };
}

async function fetchText(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000), headers: { 'User-Agent': 'PureNative-Upstream-Watcher', Accept: 'application/json,text/html,application/xml' } });
  if (!response.ok) throw new Error(`Upstream returned HTTP ${response.status}`);
  const raw = await response.text();
  if (raw.length > 5_000_000) throw new Error('Upstream response exceeded the size limit.');
  return raw;
}

async function run() {
  const apply = process.argv.includes('--apply');
  const repo = process.env.GITHUB_REPOSITORY ?? 'bawantha/purenative';
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || repo.split('/').some(part => part === '.' || part === '..')) throw new Error('Invalid repository name.');
  const token = process.env.GITHUB_TOKEN;
  if (apply && !token) throw new Error('GITHUB_TOKEN is required to create upstream review issues.');
  const repoPath = repo.split('/').map(encodeURIComponent).join('/');
  const api = async (path, options = {}) => {
    const response = await fetch(`https://api.github.com/repos/${repoPath}/${path}`, {
      ...options, signal: AbortSignal.timeout(30_000), headers: {
        Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'X-GitHub-Api-Version': '2022-11-28',
        'Content-Type': 'application/json', ...options.headers,
      },
    });
    if (!response.ok) throw new Error(`GitHub API returned HTTP ${response.status}`);
    return response;
  };
  let existing = [];
  if (apply) {
    for (let page = 1; page <= 500; page++) {
      const response = await api(`issues?state=all&per_page=100&page=${page}`);
      existing.push(...await response.json());
      if (!response.headers.get('link')?.includes('rel="next"')) break;
      if (page === 500) throw new Error('Issue history pagination limit reached; refusing incomplete deduplication.');
    }
  }
  const results = await Promise.all(sources.map(async source => {
    try {
      const change = parseSource(source.id, await fetchText(source.url));
      const issue = issueFor(source, change);
      if (!apply) return { source: source.id, change, action: 'preview' };
      if (existing.some(item => item.body?.includes(issue.marker))) return { source: source.id, change, action: 'already recorded' };
      const created = await (await api('issues', { method: 'POST', body: JSON.stringify({ title: issue.title, body: issue.body }) })).json();
      return { source: source.id, change, action: 'created review issue', url: created.html_url };
    } catch (error) { return { source: source.id, action: 'failed', error: error instanceof Error ? error.message : 'Unknown error' }; }
  }));
  await mkdir('work', { recursive: true });
  await writeFile('work/upstream-report.json', JSON.stringify(results, null, 2) + '\n');
  console.log(JSON.stringify(results, null, 2));
  if (results.some(result => result.action === 'failed')) process.exitCode = 1;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  run().catch(error => { console.error(error.message); process.exitCode = 1; });
}
