# Compatibility and validation scope

The supported target for this release candidate is deliberately narrow. Wider peer ranges require new test evidence.

| Layer | Candidate target |
| --- | --- |
| React / React DOM | 19.3.0 |
| React Native | 0.88.1 |
| Expo example | SDK 58.1 |
| React Native Web | 0.21.4; browser example and integration checks |
| TypeScript development | 6.0.3 series; strict declarations and positive/negative consumer cases |
| Node development | Root `engines` field; CI uses Node 24 |
| Native Android | SDK 58 defaults: API 24 minimum, compile SDK 37, target SDK 36; native CI exercises an API 35 emulator |
| Native iOS | SDK 58 requirements; native CI uses macOS 26's Xcode and an available iPhone simulator |

Core has no Expo dependency or added native bridge. Existing React components, refs, animations and third-party libraries can be accessed through `Native(Component, props)` or standard React `createElement`. A specific third-party integration still requires testing on the intended platform.

`npm run check` includes a genuinely independent consumer directory outside the workspace. It installs the local tarball, checks ESM/CommonJS declarations, verifies a single React instance and exercises real React rendering/state through React Native Web. This detects packaging and resolution failures hidden by workspace aliases.

The example uses React Navigation native-stack, native Screens, safe-area-context and AsyncStorage. Those are example dependencies, not core peers. Expo's compatibility check runs in CI. Keep React, React Native and Expo updates coordinated.

The scoped minimatch 11.0.8 override addresses the reported Expo fingerprinting dependency advisories, including [quadratic wildcard compilation](https://github.com/advisories/GHSA-cf2h-pxjq-68xw) and [literal escaping](https://github.com/advisories/GHSA-c859-jr93-m5j4). `createFingerprintAsync` was exercised after the override; revalidate that tool and remove the override once upstream adopts a compatible patched dependency. Do not use a forced SDK downgrade to address it.

Native simulator/emulator workflows and browser checks are distinct. A successful platform export only proves bundling. Physical device, screen-reader, large-font and right-to-left sign-offs remain explicit stable-release requirements in `releases/readiness.json`. Consult `docs/validation.md` for actual run results; this support target is not evidence that every gate has passed.
