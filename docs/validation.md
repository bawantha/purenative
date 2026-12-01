# MVP validation — 1 December 2026

Local environment: macOS, Node 24.21.0, npm 11.19.0. Example: Expo 58.1.0, React Native 0.88.1, React/React DOM 19.3.0, React Native Web 0.21.4. Versions are locked in `package-lock.json`.

| Check | Result | Scope |
| --- | --- | --- |
| `npm run check` | Passed | ESM/CommonJS build, declarations, strict workspace typing, tests, package checks |
| Vitest | 17 tests passed, 2 files | Immutable branches, nested style/child snapshots, conversion, keys, native props/refs, button styles/disabled state, hook state, context, effects and cleanup |
| Compile-time API cases | Passed | Positive/negative fluent API checks; separate NodeNext consumers select ESM `.d.ts` and CommonJS `.d.cts` through actual package exports |
| `npx expo install --check` | Passed | Expo reports dependencies up to date |
| `npm run demo:export` | Passed | Local iOS and Android Hermes bundles and web JS/assets; no signed native app or upload |
| Playwright with installed Google Chrome | 2 checks passed | Desktop viewport and Pixel 7 mobile emulation against the actual Expo/Metro bundle |
| `npm pack --workspace=purenative` | Passed | Local archive: 16 files including built exports, types, native source, README and MIT license; no React/RN bundled |
| Dependency singleton check | Passed | Demo and core resolve one React and one React Native instance |

The browser story is: press Increase/Decrease/Reset → native Pressable handler → React hook state → reconstructed descriptions → updated displayed count. All those boundaries passed. Zero does not decrement, disabled controls are exposed as disabled, no page errors were observed, and the mobile document did not overflow horizontally. There is no backend or external data request in this example.

Both screenshots were opened and visually inspected for the actual content, control labels and clipping:

- [Desktop preview](images/counter-desktop.png)
- [Mobile browser preview](images/counter-mobile.png)

An iPhone 17 simulator booted successfully, but Expo Go was not installed and its download was slow. That download was stopped and the simulator was shut down. **The counter has not been exercised on native iOS/Android hardware or in a native simulator runtime.** Browser mobile emulation does not replace that work. Safe areas, native text/layout, screen readers and gestures still need device checks before release. No signed IPA/APK was built.

## Known dependency advisory

`npm audit` reports **3 moderate entries** in the example's Expo dependency tree: `minimatch`, `@expo/fingerprint`, and `expo`. These are one underlying advisory and its dependency propagation, not three independent findings. The underlying entry is [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249), concerning globparts amplification in minimatch. Core has no bundled third-party dependencies and declares React/React Native as external peers.

The audit's proposed automatic fix changes Expo to SDK 52.0.49, a major downgrade incompatible with this SDK 58 example. No forced downgrade or unvalidated transitive major override was applied. Recheck the advisory and use a compatible upstream fix before a public release.

The simulator/browser download attempt and the package archive were local. The source is now available at [bawantha/purenative](https://github.com/bawantha/purenative). No npm publication or deployment was created. The provisional package name remains unchecked.
