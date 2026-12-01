import assert from 'node:assert/strict';
import { test } from 'node:test';
import { issueFor, parseSource, sources } from '../upstream-watch.mjs';

test('Compose watcher selects a stable version numerically, ignoring prereleases', () => {
  const result = parseSource('compose', '<version>1.9.0</version><version>1.10.0</version><version>2.0.0-alpha01</version>');
  assert.equal(result.identifier, '1.10.0');
  assert.throws(() => parseSource('compose', '<version>2.0.0-alpha01</version>'));
});
test('SwiftUI canonical hashes ignore JSON property order and react to content changes', () => {
  const a = parseSource('swiftui', JSON.stringify({ primaryContentSections: [{ type: 'text', text: 'A' }] }));
  const b = parseSource('swiftui', JSON.stringify({ primaryContentSections: [{ text: 'A', type: 'text' }] }));
  const c = parseSource('swiftui', JSON.stringify({ primaryContentSections: [{ type: 'text', text: 'B' }] }));
  assert.equal(a.identifier, b.identifier);
  assert.notEqual(a.identifier, c.identifier);
  assert.throws(() => parseSource('swiftui', '{}'));
});
test('Flutter watcher isolates meaningful main content from surrounding navigation', () => {
  const main = `<main><h1>Breaking changes and migration guides</h1><p>${'Migration details. '.repeat(10)}</p></main>`;
  assert.equal(parseSource('flutter', `<nav>A</nav>${main}`).identifier, parseSource('flutter', `<nav>B</nav>${main}`).identifier);
  assert.throws(() => parseSource('flutter', '<html>Access denied</html>'));
});
test('review issues carry a stable deduplication marker and preserve the behavior contract', () => {
  const issue = issueFor(sources[0], { identifier: '1.13.0', description: 'New stable release.' });
  assert.match(issue.marker, /purenative-upstream:compose:1\.13\.0/);
  assert(issue.body.includes(issue.marker));
  assert.match(issue.body, /do not silently change existing semantics/);
});
