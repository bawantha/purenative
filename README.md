# PureNative (working name)

**Native UI. Pure TypeScript. Zero JSX.**

An experimental React Native syntax layer with typed, immutable element builders. Write ordinary `.ts` files and let React Native do the rendering. No custom compiler, Babel plugin, additional native bridge or stylesheet is required by the library.

This is a small **0.1.0 MVP**, licensed under MIT, with source available on [GitHub](https://github.com/bawantha/purenative). The npm package has not been released. Both the workspace and library package are marked `private: true` to prevent accidental npm publication. **“PureNative” and `purenative` are provisional: npm ownership, trademarks, domains and social handles have not been checked or reserved.** Resolve naming before removing the npm publication guard.

The production direction is a stable, JSX-free TypeScript interface that preserves React Native behavior. React owns components and state; React Native owns layout and native interaction. Compose, SwiftUI and Flutter inform feature proposals. Their releases do not automatically change PureNative semantics. See the [production roadmap](docs/roadmap.md) for planned work and maintenance policy; the production milestones are not complete yet.

```ts
import { useState } from 'react';
import { Column, Text, Button } from 'purenative';

export default function App() {
  const [count, setCount] = useState(0);

  return Column([
    Text(`Count: ${count}`).fontSize(32).bold(),
    Button('Increment', () => setCount(value => value + 1))
      .background('#2563EB')
      .color('white')
      .cornerRadius(12)
      .padding(16),
  ])
    .fillMaxSize()
    .padding(24)
    .spacing(16)
    .center()
    .render();
}
```

## Run locally

Use Node **24.15+** (or a version satisfying the root `engines` field) and npm. Dependencies and their compatible Expo versions are recorded in `package-lock.json`.

```sh
git clone https://github.com/bawantha/purenative.git
cd purenative
npm ci
npm run check
npm run demo
```

From Expo's terminal menu, open iOS, Android or web. A compatible Expo Go app, simulator or emulator is required for native preview. This example uses **Expo SDK 58**, **React Native 0.88.1** and **React 19.3.0**; it needs an Expo Go version supporting that SDK. No Expo account is required for local web development.

```sh
npm run demo:web              # Expo web preview
npm run demo:export           # Local iOS, Android and web JS/assets export
npx playwright install chromium
npm run test:browser          # Actual Expo bundle, desktop + mobile browser
```

To use an existing Google Chrome installation instead of downloading Chromium, run `PLAYWRIGHT_BROWSER_CHANNEL=chrome npm run test:browser` (macOS/Linux).

`demo:export` bundles JavaScript/assets. It does not compile an IPA/APK, run a native device, or upload anything. To check Expo package compatibility, run `npx expo install --check` from `apps/example`.

## Workspace

```text
packages/core/    The purenative library; ESM + CommonJS + declarations
apps/example/    Expo counter, entirely .ts, with browser integration checks
docs/            Runtime, modifier and release limitations
.github/         CI checks; no publish/deploy workflow
```

The example consumes the local workspace package named `purenative`. Metro uses its `react-native` source entry, so edits refresh without rebuilding. Generic bundlers and CommonJS consumers use `dist`; run `npm run build` first. This package has **not** been uploaded to npm; an npm install command for a public PureNative release is intentionally omitted.

## MVP API

| Factory | Native output | Details |
| --- | --- | --- |
| `Column(children?)` | `View` | `flexDirection: 'column'` |
| `Row(children?)` | `View` | `flexDirection: 'row'` |
| `Box(children?)` | `View` | Normal View flow; no implicit overlays |
| `Text(stringOrNumber)` | `Text` | Plain text content |
| `Button(label, onPress)` | `Pressable` + `Text` | Button accessibility role, minimum height 44 |

All builders support `.padding`, `.paddingHorizontal`, `.paddingVertical`, `.margin`, `.marginHorizontal`, `.marginVertical`, `.background`, `.cornerRadius`, `.width`, `.height`, `.flex`, `.fillMaxWidth`, `.fillMaxSize`, `.opacity`, `.style`, `.props`, `.key` and `.render`.

- Layouts add `.spacing`, `.alignItems`, `.justifyContent` and `.center` (both axes).
- Text adds `.fontSize`, `.fontWeight`, `.bold`, `.color` and `.textAlign`.
- Button adds `.onPress`, `.disabled`, `.fontSize`, `.fontWeight`, `.bold`, `.color` and `.textStyle`.

`.style()` accepts a plain typed native style object. `.props()` accepts typed native event, accessibility, test and ref props, excluding `style`, `children` and `key`. Use the matching DSL methods for those. Button `.style()` affects the Pressable; `.color()` / `.textStyle()` affect its label. Disabled state suppresses native press handling and is exposed to accessibility; supply the visual disabled treatment yourself.

```ts
const heading = Text('Reusable').fontSize(24);
const green = heading.color('#176A4C');
const blue = heading.color('#2563EB');
// heading remains unchanged; all modifiers return new builders.
```

## React, hooks and interoperability

A builder is a description, **not a React element**. Return `.render()` at a component boundary, or use `toReact(builder)` when a React node is required. Nested builders are converted automatically by containers. Existing React elements pass through unchanged.

```ts
import { createElement, useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { Column, Text } from 'purenative';

function Profile({ name }: { name: string }) {
  const [visits] = useState(1);
  useEffect(() => { /* subscribe; return cleanup if needed */ }, []);
  return Text(`${name}: ${visits}`).render();
}

export function Screen() {
  return Column([
    createElement(Profile, { name: 'Ada' }),
    createElement(ActivityIndicator, { accessibilityLabel: 'Loading' }),
  ]).spacing(12).render();
}
```

Use `createElement(Profile, props)` to mount custom components. **Do not call `Profile(props)` directly.** React owns component identity, hooks, effects, context, refs and reconciliation. Define custom component types outside render functions, as in ordinary React. You can also place `builder.render()` inside existing JSX applications.

Use stable `.key(id)` values for changing lists:

```ts
Column(items.map(item => Text(item.title).key(item.id))).render();
```

Unkeyed children keep positional identity; key warnings are not guaranteed by this helper. Containers accept arrays, nested arrays, booleans, `null`, `undefined`, builders and existing React elements. Raw strings/numbers belong in `Text`, not directly in `Column`, `Row` or `Box`.

## Modifier ordering and limitations

Modifiers merge properties into **one native style object**, without adding wrapper Views. Later writes to the **same property** win. This is **not Compose's ordered modifier chain**:

```ts
Box().padding(8).padding(24);                    // padding: 24
Box().background('red').padding(8);              // one View
Box().padding(8).background('red');              // same appearance
Box().paddingHorizontal(8).padding(24);          // both properties remain
```

React Native/Yoga resolves shorthand, axis and edge precedence, regardless of the order of those different property names. `.paddingHorizontal(8).padding(24)` does not clear the earlier horizontal property. Use one consistent spacing form or specify the final edge values yourself. Nested `Box` containers are the explicit way to create separate padding/background layers.

Other MVP limits:

- Only the five factories above; no text input, rich text, lists, navigation, theme engine or standalone `Modifier` object yet. Use existing React Native components through `createElement`.
- Conservative peer ranges: React `^19.3.0`, React Native `^0.88.0`. Older releases have not been validated. Expo is only needed by the example.
- `.fillMaxSize()` is `{ flex: 1, width: '100%' }`; it fills available flex space, not an unconstrained screen. The app handles safe areas.
- Box is a View, not an automatic Compose-style overlay. Absolute positioning remains an explicit native style.
- Builders snapshot their styles and child arrays. Native props are shallow-copied like React props: treat nested props, callbacks, refs and opaque animated/native objects as caller-owned values; don't mutate them after use.
- Style arrays, StyleSheet IDs and Pressable style callbacks are outside `.style()` for now. Render existing native elements directly for those APIs.
- Every chain allocates descriptions and copies state. No performance or bundle-size claim has been benchmarked; use native virtualized lists for large collections.
- Web integration tests do not prove native touch, layout, font or assistive-technology behavior. Native device checks remain a release gate.

See [runtime semantics](docs/semantics.md) and the [release checklist](docs/releasing.md) for details.

## Validation and contributing

`npm run check` builds the library, checks the full workspace including positive/negative API typing cases, runs real React Native Web integration tests and checks the package contents/entry points. `npm run test:browser` exercises the actual Metro/Expo bundle. CI also exports all three platforms. There is no publish step.

The initial local checks passed: 17 unit/integration tests, two browser checks and all three platform exports. Native runtime checks are still outstanding. See the [validation record](docs/validation.md) for screenshots, exact scope and the known moderate advisory in Expo's dependency tree.

Please include the smallest `.ts` reproduction, expected behavior, platform and SDK version with an issue or pull request. For a change, run the relevant checks above and document changes to native style semantics. Keep the MVP small; grow the API from real use cases.

## License

[MIT](LICENSE) © 2026 PureNative contributors. Third-party dependencies retain their own licenses.
