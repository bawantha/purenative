import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const platform = process.argv[2];
if (!['android', 'ios'].includes(platform)) throw new Error('Usage: node scripts/prepare-native.mjs android|ios');
const project = fileURLToPath(new URL('../apps/example/', import.meta.url));
execFileSync('npx', ['expo', 'prebuild', '--platform', platform, '--no-install'], { cwd: project, stdio: 'inherit' });
if (platform === 'android') {
  const path = new URL('../apps/example/android/gradle/wrapper/gradle-wrapper.properties', import.meta.url);
  const original = await readFile(path, 'utf8');
  const updated = /networkTimeout=\d+/.test(original)
    ? original.replace(/networkTimeout=\d+/, 'networkTimeout=120000')
    : `${original}\nnetworkTimeout=120000\n`;
  await writeFile(path, updated);
}
