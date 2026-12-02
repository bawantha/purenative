import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { build } from 'esbuild';
import { JSDOM } from 'jsdom';

const root = fileURLToPath(new URL('../', import.meta.url));
const scratch = process.env.RUNNER_TEMP
  ? resolve(process.env.RUNNER_TEMP, 'purenative-consumers')
  : fileURLToPath(new URL('../../../work/consumers/', import.meta.url));
await mkdir(scratch, { recursive: true });
const directory = await mkdtemp(resolve(scratch, 'consumer-'));
let passed = false;
const run = (command, args, cwd = directory) => execFileSync(command, args, { cwd, stdio: 'inherit' });
try {
  const core = JSON.parse(await readFile(`${root}packages/core/package.json`, 'utf8'));
  const [packed] = JSON.parse(execFileSync('npm', [
    'pack', '--workspace=./packages/core', '--ignore-scripts', '--json', '--pack-destination', directory,
  ], { cwd: root, encoding: 'utf8' }));
  await writeFile(`${directory}/package.json`, JSON.stringify({
    name: 'purenative-independent-consumer', version: '1.0.0', private: true, type: 'module',
    dependencies: {
      [core.name]: `file:./${packed.filename}`, react: '19.3.0', 'react-dom': '19.3.0',
      'react-native': '0.88.1', 'react-native-web': '0.21.4', '@types/react': '19.3.3',
    },
  }));
  run('npm', ['install', '--workspaces=false', '--ignore-scripts', '--prefer-offline', '--no-audit', '--no-fund']);
  const require = createRequire(`${directory}/package.json`);
  const resolved = await realpath(require.resolve(core.name));
  assert(resolved.startsWith(`${directory}/node_modules/${core.name}/`), 'Consumer must use the packed package, not the workspace.');
  await cp(`${root}scripts/fixtures/consumer.mts`, `${directory}/consumer.mts`);
  await cp(`${root}scripts/fixtures/consumer.cts`, `${directory}/consumer.cts`);
  run(process.execPath, [
    `${root}node_modules/typescript/bin/tsc`, '--ignoreConfig', '--noEmit', '--strict', '--skipLibCheck',
    '--target', 'ES2022', '--module', 'NodeNext', '--moduleResolution', 'NodeNext',
    'consumer.mts', 'consumer.cts',
  ]);
  await writeFile(`${directory}/runtime.ts`, `
    import {createElement,useState} from 'react';
    import {createRoot} from 'react-dom/client';
    import {Column,Text,Button,TextField,Scroll,createTheme,Native} from '${core.name}';
    const Theme=createTheme({light:{ink:'black'},dark:{ink:'white'}});
    function App(){const [count,setCount]=useState(0);return Column([
      Text('Packed: '+count),Button('Increase',()=>setCount(value=>value+1)),
      TextField('',()=>{}).placeholder('Packed input'),Scroll([Text('Scroll')])
    ]).render();}
    createRoot(document.getElementById('app')!).render(createElement(Theme.Provider,null,createElement(App)));
  `);
  const bundle = await build({
    absWorkingDir: directory, entryPoints: ['runtime.ts'], bundle: true, write: false,
    format: 'iife', platform: 'browser', alias: { 'react-native': require.resolve('react-native-web') }, metafile: true,
    define: { 'process.env.NODE_ENV': '"production"' },
  });
  await writeFile(`${directory}/bundle-meta.json`, JSON.stringify(bundle.metafile, null, 2));
  assert.equal(Object.keys(bundle.metafile.inputs).filter(path => /(?:^|\/)react\/index\.js$/.test(path)).length, 1,
    'Packed consumer must bundle exactly one React instance.');
  const dom = new JSDOM('<div id="app"></div>', { url: 'http://localhost', runScripts: 'outside-only', pretendToBeVisual: true });
  try {
    dom.window.eval(bundle.outputFiles[0].text);
    const waitFor = async predicate => {
      for (let attempt = 0; attempt < 100; attempt++) {
        if (predicate()) return;
        await new Promise(resolve => setTimeout(resolve, 20));
      }
      throw new Error('Packed consumer failed to render/update.');
    };
    await waitFor(() => dom.window.document.body.textContent.includes('Packed: 0'));
    dom.window.document.querySelector('[role="button"]').click();
    await waitFor(() => dom.window.document.body.textContent.includes('Packed: 1'));
  } finally { dom.window.close(); }
  console.log(`Independent consumer passed: packed ${core.name}@${core.version}; ESM/CommonJS declarations, real React rendering, hooks and input/scroll exports.`);
  passed = true;
} finally {
  if (passed) await rm(directory, { recursive: true, force: true });
  else console.error(`Consumer reproduction retained at ${directory}`);
}
