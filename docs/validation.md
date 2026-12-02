# Release-candidate validation — 2 December 2026

Current candidate: **@bawantharajapaksha/purenative 0.2.0-rc.2**. This changes the npm identity and consumer imports after the unscoped registry name was rejected; the core runtime API is unchanged from rc.1. The scoped rc.2 package passed the local build, strict types, 36 unit/integration cases, 9 maintenance/release-policy cases, independent installed-package consumer and 10 browser cases. The complete native matrix also passed on rc.2 source `60c8ca9`; details are recorded below. Local environment: macOS, Node 24.21.0 and npm 11.19.0. Expo 58.1, React Native 0.88.1, React 19.3.0 and TypeScript 6.0.3. See the lockfile and [compatibility.md](compatibility.md).

| Check | Most recent local result | Scope |
| --- | --- | --- |
| `npm run check` | Passed | Builds, strict typing, unit/integration tests, maintenance tests, package checks, isolated consumer |
| Vitest | 36 passed, 5 files | Original builder/lifecycle cases, controlled inputs, refs, keyed virtualized rows, native props, themes, immutable sharing, storage concurrency/recovery/limits and render-error recovery |
| Maintenance and release tools | 13 passed (9 at release, 4 added after publication) | Stable Compose selection, canonical SwiftUI content digests, Flutter content isolation, review markers; mandatory stable gates, version/tag policy, archive integrity and publication source checks; public propagation, downloaded bytes, bootstrap aliases and processing timeouts |
| Independent consumer | Passed | Installs the tarball outside the workspace, checks ESM/CommonJS declarations, enforces one React copy, mounts a real React app and updates hook state |
| Browser end-to-end | 10 passed | Actual Expo bundle in installed Chrome; desktop and mobile counter, task creation/validation/persistence/completion/deletion, modal cancellation, saved appearance, corrupt-data recovery and direct form navigation in a 568×320 viewport |
| Expo dependency compatibility | Passed before final release preparation; rechecked after example additions | Explicit SDK dependency alignment |
| npm release preparation/dry run | Passed | Staged public manifest, archive integrity and explicit `next` tag; no upload |
| Upstream source preview | Passed | Official Compose, SwiftUI and Flutter sources parsed successfully; no issues created by the local preview |
| `npm audit` | 0 vulnerabilities | Scoped patched minimatch override applied; recheck at release time |
| Expo fingerprinting | Passed | Generated a valid Android project fingerprint after the dependency override |
| Workflow syntax | Passed | actionlint 1.7.12; native and release execution evidence is separate |
| Native Android release app | Passed locally for rc.2 in 57.4 seconds | arm64 release APK, build 3, installed on the local API 37 Pixel 10 emulator; full shared flow passed. Two earlier local attempts failed on input focus; see the qualification below |
| Native Android CI | Passed on rc.2 source `60c8ca9` | Linux x86_64 release APK on a clean API 35 emulator and full shared Maestro flow; [verified native matrix](https://github.com/bawantha/purenative/actions/runs/46775806699) |
| Native iOS local baseline | Passed for rc.1 | iPhone 17 Pro / iOS 26.5; rc.2 is covered separately by the fresh CI build and flow below |
| Native iOS CI | Passed on rc.2 source `60c8ca9` in 174.3 seconds | iPhone 17 Pro / iOS 26.4, release build 3; exact text entry, restart persistence, modals, saved appearance and counter; [verified native matrix](https://github.com/bawantha/purenative/actions/runs/46775806699) |
| Physical-device / VoiceOver / TalkBack / large-font / RTL acceptance | Outstanding | Versioned manual gates in `releases/readiness.json` |

The Tasks story exercises real persisted data and native navigation: validate input → save locally → reload → open details → complete → cancel deletion → confirm deletion → reload again. Theme preferences survive reload. Invalid/future-schema data is not overwritten until the user explicitly resets it. Failed writes preserve the previous document, concurrent operations are serialized, and the writer respects the same task limit as the reader.

The local API 37 emulator produced intermittent text-entry focus failures: one attempt split a title across two fields, and another put notes into the title field. The unchanged flow later passed in 57.4 seconds; the separate, clean API 35 CI flow also passed. The cause of the local focus changes was not established. Logs and failure screenshots were retained, and physical-device/keyboard acceptance remains outstanding. The emulator's hardware-keyboard IME setting was checked and restored to its original value.

Screenshots from the successful browser run were opened and inspected for labels, actual content, clipping, theme consistency and horizontal overflow:

- [Tasks, desktop](images/tasks-desktop.png)
- [Tasks, mobile browser](images/tasks-mobile.png)
- [Settings, dark mobile browser](images/settings-dark-mobile.png)

The Android form now includes a header Save action above the keyboard and validation beside its title field. Local native captures were inspected for the [form](images/new-task-android.png), [task list](images/tasks-android.png) and [details](images/task-details-android.png); native logs and screenshots remain separate from browser evidence. The CI-built iOS release app was also installed locally; its [task list](images/tasks-ios.png), [form](images/new-task-ios.png) and [dark settings](images/settings-dark-ios.png) were inspected. Native-stack now sets the status-bar foreground for every route from the selected theme; the [counter screenshot](images/counter-ios.png) verifies white status text over the dark header. The corrected local iOS flow passed after rebundling the CI-built release app with this navigation change.

## Construction benchmark

Node 24.21.0, macOS arm64; 100 measured samples after warm-up. Values below are milliseconds for the entire named operation.

| Scenario | Median ms | p95 ms |
| --- | --- | --- |
| 100-row construction and React element conversion | 0.498 | 1.239 |
| 100 immutable branches with shared nested styles | 0.183 | 0.525 |
| 100 styled interactive descriptions | 0.435 | 0.895 |

This measures description construction and React element creation. It excludes native layout, frame rate, device memory and end-user responsiveness. The measurements are a local baseline, not a performance guarantee. `npm run benchmark` writes a fresh machine-specific report to `work/benchmark.json`.

## Dependency advisory resolution

The initial MVP reported three moderate entries propagating one minimatch advisory through Expo fingerprinting. The final 2 December scan found newly recorded advisories affecting the previous minimatch 11.0.1 override. The scoped `@expo/fingerprint` override now selects minimatch 11.0.8, addressing [quadratic compilation](https://github.com/advisories/GHSA-cf2h-pxjq-68xw) and [literal escaping](https://github.com/advisories/GHSA-c859-jr93-m5j4). After the update, full `npm audit` reported zero vulnerabilities, the dependency tree was valid and Android fingerprint generation passed with 19 sources. No forced SDK downgrade was used.

## Runtime revision and hosted checks

The rc.2 release source is `60c8ca91707aead178f2fe6ca3dc7a62bb6ec260`, reviewed in [PR 11](https://github.com/bawantha/purenative/pull/11) and merged as `65fabfce85840692b52609e7d677a0a7ba656335`. Both commits have Git tree `9fb351d02049d62ac8c8041c16f1e95bc46ad92f`. The [web/package CI](https://github.com/bawantha/purenative/actions/runs/46775806694) and [Android/iOS matrix](https://github.com/bawantha/purenative/actions/runs/46775806699) passed on the exact release source. Package archive, source ZIP and release manifest identify that revision. Validation documentation may advance independently of the frozen release revision.

## Publication and remaining scope

The [0.2.0-rc.2 GitHub prerelease](https://github.com/bawantha/purenative/releases/tag/v0.2.0-rc.2) and [npm package](https://www.npmjs.com/package/@bawantharajapaksha/purenative) are public. Registry metadata, the `next` dist-tag and the downloaded archive's SHA-512 integrity were verified against the frozen release manifest. Registry ownership lists `bawantharajapaksha`. The release includes package/source archives, an integrity manifest, a registry verification report, SHA-256 checksums, the arm64 Android preview and the tested iOS simulator app.

npm rejected the original unscoped name as too similar to `pure-native`. The scoped upload was accepted, then took several minutes to become publicly available. npm also assigned `latest` to this first publication despite the explicit `next` upload; authenticated removal was rejected with HTTP 400. Both tags currently select **0.2.0-rc.2**, which remains a prerelease. This is recorded as `prereleaseIsDefault` in the verification report, not as stable-release acceptance. See [release operation](releasing.md) for the registry behavior and read-only verification command.

Post-publication tooling adds four focused propagation/integrity/alias/timeout tests, a public-download verification step for future uploads and a weekly dependency audit that blocks the required CI check on high or critical advisories. The library archive remains the frozen rc.2 artifact.

Native bundle export, emulator/simulator interaction, physical-device QA and accessibility sign-off are distinct checks. Pending entries above must not be represented as passed. Stable publication is deliberately gated by `releases/readiness.json`.
