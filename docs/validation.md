# Release-candidate validation — 2 December 2026

Current candidate: **@bawantharajapaksha/purenative 0.2.0-rc.2**. This changes the npm identity and consumer imports after the unscoped registry name was rejected; the core runtime API is unchanged from rc.1. The scoped rc.2 package passed the local build, strict types, 36 unit/integration cases, 9 maintenance/release-policy cases, independent installed-package consumer and 10 browser cases. The native results below record rc.1 source `7a28026`; rc.2 must also pass its own CI before publication. Local environment: macOS, Node 24.21.0 and npm 11.19.0. Expo 58.1, React Native 0.88.1, React 19.3.0 and TypeScript 6.0.3. See the lockfile and [compatibility.md](compatibility.md).

| Check | Most recent local result | Scope |
| --- | --- | --- |
| `npm run check` | Passed | Builds, strict typing, unit/integration tests, maintenance tests, package checks, isolated consumer |
| Vitest | 36 passed, 5 files | Original builder/lifecycle cases, controlled inputs, refs, keyed virtualized rows, native props, themes, immutable sharing, storage concurrency/recovery/limits and render-error recovery |
| Maintenance and release tools | 9 passed | Stable Compose selection, canonical SwiftUI content digests, Flutter content isolation, review markers; mandatory stable gates, version/tag policy, archive integrity and publication source checks |
| Independent consumer | Passed | Installs the tarball outside the workspace, checks ESM/CommonJS declarations, enforces one React copy, mounts a real React app and updates hook state |
| Browser end-to-end | 10 passed | Actual Expo bundle in installed Chrome; desktop and mobile counter, task creation/validation/persistence/completion/deletion, modal cancellation, saved appearance, corrupt-data recovery and direct form navigation in a 568×320 viewport |
| Expo dependency compatibility | Passed before final release preparation; rechecked after example additions | Explicit SDK dependency alignment |
| npm release preparation/dry run | Passed | Staged public manifest, archive integrity and explicit `next` tag; no upload |
| Upstream source preview | Passed | Official Compose, SwiftUI and Flutter sources parsed successfully; no issues created by the local preview |
| `npm audit` | 0 vulnerabilities | Scoped patched minimatch override applied; recheck at release time |
| Expo fingerprinting | Passed | Generated a valid Android project fingerprint after the dependency override |
| Workflow syntax | Passed | actionlint 1.7.12; native and release execution evidence is separate |
| Native Android release app | Passed locally | arm64 release APK built after native project regeneration, installed on the Pixel 10 emulator; shared flow including creation/status/deletion persistence across app restarts passed |
| Native Android CI | Passed on release commit `7a28026` | Linux x86_64 release APK and full shared Maestro flow; [verified native matrix](https://github.com/bawantha/purenative/actions/runs/46769162865). The local arm64 preview also passed the complete flow |
| Native iOS release application | Passed locally using the CI-built release app | iPhone 17 Pro simulator, iOS 26.5; full task, restart, theme and counter flow passed after matching the counter accessibility label |
| Native iOS CI | Passed on release commit `7a28026` | iPhone 17 Pro / iOS 26.4 release app, including exact text entry, restart persistence, modals, saved appearance and the counter; [verified native matrix](https://github.com/bawantha/purenative/actions/runs/46769162865) |
| Physical-device / VoiceOver / TalkBack / large-font / RTL acceptance | Outstanding | Versioned manual gates in `releases/readiness.json` |

The Tasks story exercises real persisted data and native navigation: validate input → save locally → reload → open details → complete → cancel deletion → confirm deletion → reload again. Theme preferences survive reload. Invalid/future-schema data is not overwritten until the user explicitly resets it. Failed writes preserve the previous document, concurrent operations are serialized, and the writer respects the same task limit as the reader.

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

The release source is `7a28026182caceb0cefa7aab898aba6f7e79290c`, the merge of verified commit `502f7d12133bb2ad3a6081b82f3f74f79b467044`. Both commits have Git tree `f14166ce4634a63f0947c7f96319ae98951cdc77`. The [web/package CI](https://github.com/bawantha/purenative/actions/runs/46769163555) and [native matrix](https://github.com/bawantha/purenative/actions/runs/46769162865) passed on the release commit. Validation documentation may advance independently of the release revision.

## Publication and remaining scope

Source and the [0.2.0-rc.1 prerelease](https://github.com/bawantha/purenative/releases/tag/v0.2.0-rc.1) are public on GitHub. The release includes the installable package archive, source archive, integrity manifest, SHA-256 checksums, an arm64-v8a Android validation APK and an iOS simulator application. The package was prepared and dry-run inspected. npm account sign-in and two-factor authentication are verified; the fresh per-upload approval succeeded, then npm rejected `purenative` with E403 because it is too similar to the existing `pure-native` package. No npm package was uploaded. The next candidate uses the owning account scope `@bawantharajapaksha/purenative`; its registry upload and final project naming acceptance remain outstanding.

Native bundle export, emulator/simulator interaction, physical-device QA and accessibility sign-off are distinct checks. Pending entries above must not be represented as passed. Stable publication is deliberately gated by `releases/readiness.json`.
