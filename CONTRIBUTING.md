# Contributing

PureNative is available as an early preview on [npm](https://www.npmjs.com/package/@bawantharajapaksha/purenative). The project name remains provisional.

Follow the [accepted production direction and roadmap](docs/roadmap.md): preserve React Native semantics, React-managed state/lifecycle and typed native interoperability. Add features against documented use cases and the roadmap's acceptance criteria.

Use a Node version matching `package.json` and run `npm ci`, then `npm run check`. For example changes, also run `npm run demo:export` and `npm run test:browser` after installing Chromium with `npx playwright install chromium`. Run `npx expo install --check` from `apps/example` when changing Expo dependencies.

Keep public examples in `.ts` without JSX. Preserve native prop typing, immutable modifier branches and React-managed component identity. Include a focused regression test for changes to state, lifecycle, events, key reconciliation or style precedence. Add compile-time cases in `packages/core/tests/types.ts` for changes to the fluent API. A runtime change that alters a native style must update its semantics documentation.

Describe the problem, resulting behavior and checks run in a pull request. Grow factories from documented use cases; native interoperability remains the escape hatch for integrations. Do not add publish automation or remove `private: true` as a side effect of another change.
