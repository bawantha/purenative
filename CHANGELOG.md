# Changelog

## 0.2.0-rc.2

- Changed the npm package and consumer imports to `@bawantharajapaksha/purenative` after npm rejected `purenative` as too similar to `pure-native`.
- Updated workspace, isolated-consumer and release checks for scoped packages. The core runtime API is unchanged from rc.1.
- Patched the scoped Expo fingerprinting minimatch override to 11.0.8 for newly recorded dependency advisories; revalidated fingerprint generation and the full dependency audit.
- Recorded the final rc.1 native validation and public GitHub prerelease; stable-release manual checks remain outstanding.
- Added post-publication registry/archive verification, processing retries and bootstrap-tag reporting, plus a scheduled dependency audit that blocks high or critical advisories.

## 0.2.0-rc.1

Release candidate on the `next` release track. Manual stable-release gates are recorded in `releases/readiness.json`.

- Added controlled TextField and Switch, Image, Loading, Scroll, virtualized List, Modal, Pressable and a typed Native component wrapper.
- Added React-context themes, native pressed-state style callbacks, logical spacing and size constraints.
- Shared trusted immutable snapshots across modifier branches to avoid repeatedly copying nested styles and child arrays.
- Replaced the landing counter with PureNative Tasks: local persistence, validated forms, native navigation, task completion/deletion, explicit corrupt-data recovery and saved theme preferences. The counter remains accessible at `/counter` and from Settings.
- Added isolated packed-package consumer checks, performance baselines, native validation workflows and reviewed dependency maintenance.
- Added an upstream documentation watcher for Compose, SwiftUI and Flutter, with source links and deduplicated review issues.
- Added release-candidate packaging, integrity-checked npm dry runs, a trusted-publishing workflow and stable-release evidence gates.
- Required complete stable-release evidence and matching committed source before registry uploads; candidate preparation records archive integrity and source revision.
- Kept form submission above native keyboards, placed title validation beside its field and checked task/status/deletion persistence across native app restarts.
- Updated TypeScript to Expo's recommended 6.0 series and applied a scoped minimatch override for Expo fingerprinting, with fingerprint validation.

## 0.1.0

Initial unpublished MVP: Column, Row, Box, Text, Button, immutable fluent modifiers, conversion to React elements, Expo counter, tests, documentation and MIT license.
