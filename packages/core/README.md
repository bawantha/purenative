# PureNative (working name)

**Native UI. Pure TypeScript. Zero JSX.**

An experimental React Native syntax layer with typed, immutable element builders. Write ordinary `.ts` files and let React Native do the rendering. No custom compiler, Babel plugin, additional native bridge or stylesheet is required by the library.

This is a small **0.1.0 MVP**, licensed under MIT, with source available on [GitHub](https://github.com/bawantha/purenative). The npm package has not been released. Both the workspace and library package are marked `private: true` to prevent accidental npm publication. **“PureNative” and `purenative` are provisional: npm ownership, trademarks, domains and social handles have not been checked or reserved.** Resolve naming before removing the npm publication guard.

The production direction preserves React Native layout, React component identity and native interaction through a JSX-free TypeScript interface. Modifiers retain native style-merge semantics. Compose, SwiftUI and Flutter are design references for reviewed feature proposals; their releases do not automatically alter this API.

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

## Development

This package lives in an npm workspace with an Expo counter example. From the repository root, run `npm ci` and `npm run check`. React and React Native are external peer dependencies; Expo is needed only by the example. Built exports include ESM, CommonJS and TypeScript declarations. Metro uses the included TypeScript source entry.

## License

MIT © 2026 PureNative contributors. See [LICENSE](LICENSE).
