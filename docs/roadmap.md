# Production direction and roadmap

Decision accepted on 1 December 2026: PureNative will provide a stable, JSX-free TypeScript interface that preserves React Native behavior. This document records the chosen direction and proposed delivery order. Implementation status is recorded below; pending validation is not treated as completed work.

## Product contract

- React owns component identity, hooks, context, refs, scheduling and lifecycle.
- React Native owns layout, native events and platform behavior. Fluent factories describe existing React Native elements.
- Modifiers merge native style properties. Later writes to the same property win; native shorthand/axis/edge precedence still applies. Explicit containers create separate layout layers. An upstream framework release must not silently change this contract.
- Standard React elements and typed native props remain available for incremental adoption and unsupported APIs.
- Navigation, application state, networking, storage and authentication use existing React ecosystem integrations. Core growth focuses on UI construction.
- Compose, SwiftUI and Flutter are design references. Adopt useful ideas through reviewed proposals with native feasibility, compatibility and accessibility evidence.

## Current implementation

Version 0.2.0-rc.1 introduced the expanded native controls, Native interoperability, context themes, pressed-state styling, immutable snapshot sharing and the local-first Tasks example. Unit, browser, packed-consumer and construction benchmark checks are implemented. Native Android/iOS release-build and Maestro workflows are configured. Consult [validation.md](validation.md) for actual results.

Weekly Dependabot updates, an official-source upstream watcher and integrity-checked release preparation are implemented. They do not automatically merge API changes or publish npm packages. The scoped 0.2.0-rc.2 package is published on npm with verified public archive integrity. Required CI now includes a weekly dependency audit, and publication waits for public availability. Trusted-publisher validation, a backup maintainer and manual stable-release evidence remain outstanding.

## Milestone 1: native-verified core

Establish dependable behavior before growing the API.

- Document a deliberately small support matrix: explicit React/React Native/Expo combinations, supported operating systems and required tooling. Broaden peer ranges only after validation.
- Exercise the existing controls on iOS and Android, with automated native interaction checks and recorded physical-device checks.
- Cover native refs, state and effect retention, keyed list reordering, conditional children and third-party React component interoperability.
- Check screen readers, focus, large fonts, long text, right-to-left layout, safe areas and disabled behavior.
- Install the packed library in a separate consumer and validate types, Metro source resolution and built exports outside workspace aliases.
- Establish performance measurements for description construction, rendering, repeated updates and memory use. Optimize immutable state sharing only against evidence while preserving the contract.

Acceptance: the packed package works in the documented native configurations, behavioral checks pass, and the validation record identifies what was actually exercised and any remaining limits.

## Milestone 2: a realistic application

Grow the API from one example with a form, a virtualized list, a detail screen, images, a modal and keyboard handling. Navigation uses a documented existing integration. Examples and application UI stay in `.ts` without JSX.

The following factories are implemented; native acceptance evidence is still tracked separately:

| Capability | Native foundation | Important checks |
| --- | --- | --- |
| TextField | TextInput | Controlled values, selection, focus/ref, keyboard, accessibility |
| Image | Image | Sources, sizing, load/error states and accessibility |
| Scroll | ScrollView | Content styles, keyboard handling and native scroll refs |
| List | FlatList | Typed items, stable keys, virtualization, state retention and scroll performance |
| Switch | Switch | Controlled value, disabled state and accessibility |
| Modal | Modal | Visibility, dismissal, focus and platform differences |
| Loading indicator | ActivityIndicator | Visibility, accessibility and native props |

Add reusable tokens, theme switching and responsive examples using React context and native APIs. Test the realistic example under theme changes, large fonts and both layout directions. Document animated-style and gesture integrations with existing libraries before considering dedicated adapters.

Acceptance: the example's complete flows work on both native platforms using the packed package, including validation errors, empty/loading states and keyboard interaction. New factories preserve native prop/ref typing and have focused regression checks.

## Milestone 3: release and maintenance

Prepare a stable release only after native, package-consumer, compatibility and example gates are satisfied. Resolve naming, dependency advisories and the remaining [release checklist](releasing.md); add changelogs, versioning and migration guidance. Keep npm publication disabled until separately authorized.

Two different maintenance streams are implemented:

| Stream | Input | Result |
| --- | --- | --- |
| Compatibility | React, React Native, Expo, tooling and GitHub Actions updates | Coordinated dependency PRs with compatibility, native and package checks |
| Feature research | Official Compose, SwiftUI and Flutter releases | Reviewed proposals explaining user benefit, native feasibility, behavior, minimum platform versions and tests |

Start dependency maintenance with PRs for review. React/RN/Expo combinations must stay aligned; an independent version bump is insufficient. Keep supported combinations separate from optional upcoming-version checks.

Consider automatic merges later for narrowly allowlisted development-tool patches after required checks are dependable. Dependency update labels or a green build alone do not authorize changes to public APIs, native behavior, support ranges or releases.

A framework watcher should retain source links and release identifiers, avoid duplicate proposals, and distinguish applicable, partially supported and irrelevant upstream changes. An AI implementation proposal needs tests against the existing contract and human review of product/behavior changes. The weekly workflows are defined in `.github`; autonomous merging is not enabled and npm publication remains an explicit release action.

Acceptance: update PRs and failure reports are actionable, required checks are enforced, releases are traceable to reviewed commits, and a named owner plus a backup can handle exceptions. Routine maintenance can be automated; ongoing ownership is still required.

## Immediate next milestone

Finish native acceptance runs and the remaining manual release evidence, keeping the current native style-merge contract stable. The task application and expanded controls now provide the concrete integration surface for that work.
