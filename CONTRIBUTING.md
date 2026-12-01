# Contributing

This repository contains an experimental MVP. The npm package is unreleased, and package and project names remain provisional.

Follow the [accepted production direction and roadmap](docs/roadmap.md): preserve React Native semantics, React-managed state/lifecycle and typed native interoperability. Add features against documented use cases and the roadmap's acceptance criteria.

Use a Node version matching `package.json` and run `npm ci`, then `npm run check`. For example changes, also run `npm run demo:export` and `npm run test:browser` after installing Chromium with `npx playwright install chromium`. Run `npx expo install --check` from `apps/example` when changing Expo dependencies.

Keep public examples in `.ts` without JSX. Preserve native prop typing, immutable modifier branches and React-managed component identity. Include a focused regression test for changes to state, lifecycle, events, key reconciliation or style precedence. Add compile-time cases in `packages/core/tests/types.ts` for changes to the fluent API. A runtime change that alters a native style must update its semantics documentation.

Describe the problem, resulting behavior and checks run in a pull request. Avoid adding factories until the existing five prove useful; native interoperability is the escape hatch for the MVP. Do not add publish automation or remove `private: true` as a side effect of another change.
