# Changelog

## 0.2.0-rc.1

Release candidate; npm distribution is not yet published. Manual stable-release gates are recorded in `releases/readiness.json`.

- Added controlled TextField and Switch, Image, Loading, Scroll, virtualized List, Modal, Pressable and a typed Native component wrapper.
- Added React-context themes, native pressed-state style callbacks, logical spacing and size constraints.
- Shared trusted immutable snapshots across modifier branches to avoid repeatedly copying nested styles and child arrays.
- Replaced the landing counter with PureNative Tasks: local persistence, validated forms, native navigation, task completion/deletion, explicit corrupt-data recovery and saved theme preferences. The counter remains accessible at `/counter` and from Settings.
- Added isolated packed-package consumer checks, performance baselines, native validation workflows and reviewed dependency maintenance.
- Added an upstream documentation watcher for Compose, SwiftUI and Flutter, with source links and deduplicated review issues.
- Added release-candidate packaging, integrity-checked npm dry runs, a trusted-publishing workflow and stable-release evidence gates.
- Updated TypeScript to Expo's recommended 6.0 series and applied a scoped minimatch override for Expo fingerprinting, with fingerprint validation.

## 0.1.0

Initial unpublished MVP: Column, Row, Box, Text, Button, immutable fluent modifiers, conversion to React elements, Expo counter, tests, documentation and MIT license.
