import { mkdir, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { performance } from 'node:perf_hooks';

const result = await build({
  stdin: { contents: "export {Column,Text,Button} from './packages/core/src/index';", resolveDir: process.cwd() },
  bundle: true, platform: 'node', format: 'cjs', write: false,
  alias: { 'react-native': 'react-native-web' }, external: ['react', 'react-dom'],
});
await mkdir('work', { recursive: true });
await writeFile('work/benchmark-library.cjs', result.outputFiles[0].text);
const { Column, Text, Button } = (await import('../work/benchmark-library.cjs')).default;
const nativeBase = Text('Reusable').fontSize(16).style({ transform: [{ scale: 1 }] });
const operations = {
  '100-row construction and React element conversion': () => Column(Array.from({ length: 100 }, (_, index) =>
    Text(`Row ${index}`).fontSize(16).padding(8).key(index))).padding(16).spacing(8).render(),
  '100 immutable branches with shared nested styles': () => Array.from({ length: 100 }, (_, index) =>
    nativeBase.padding(index).color(index % 2 ? 'red' : 'blue').render()),
  '100 styled interactive descriptions': () => Array.from({ length: 100 }, () =>
    Button('Save', () => {}).padding(16).background('green').color('white').stateStyle(({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })).render()),
};
const rows = [];
for (const [scenario, operation] of Object.entries(operations)) {
  for (let i = 0; i < 20; i++) operation();
  const samples = [];
  for (let i = 0; i < 100; i++) { const start = performance.now(); operation(); samples.push(performance.now() - start); }
  samples.sort((a, b) => a - b);
  rows.push({ scenario, medianMs: +samples[50].toFixed(3), p95Ms: +samples[95].toFixed(3) });
}
const report = { node: process.version, platform: process.platform, architecture: process.arch, samples: 100,
  scope: 'Description construction and React element creation only; excludes native rendering, frames and device memory.', results: rows };
await writeFile('work/benchmark.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
