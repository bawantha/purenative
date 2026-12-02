# PureNative (working name)

**Native UI. Pure TypeScript. Zero JSX.**

A typed, immutable fluent interface for React Native. React owns components, hooks and lifecycle; React Native owns layout and native interaction. Consumers write ordinary `.ts` files with no custom compiler or additional native bridge from core.

**Current version: 0.2.0-rc.2, a release candidate.** Source is public on [GitHub](https://github.com/bawantha/purenative). Published candidates use npm's `next` tag. Stable-release requirements, including physical-device and assistive-technology checks, remain in the repository release-readiness record. This repository does not claim that green browser tests alone establish native production readiness.

The npm package name is `@bawantharajapaksha/purenative`. npm rejected the unscoped name `purenative` as too similar to the existing `pure-native` package. “PureNative” remains a working project name; a registry scope does not establish trademark clearance. The workspace and core remain `private: true`; release tooling changes only a staged package manifest after the appropriate checks.

```ts
import { useState } from 'react';
import { Column, Text, Button } from '@bawantharajapaksha/purenative';

export default function Counter() {
  const [count, setCount] = useState(0);
  return Column([
    Text(`Count: ${count}`).fontSize(32).bold(),
    Button('Increase', () => setCount(value => value + 1))
      .padding(16).background('#176A4C').color('white').cornerRadius(12),
  ]).fillMaxSize().padding(24).spacing(16).center().render();
}
```

## Install a published candidate

In an existing React Native 0.88 / React 19.3 application (or Expo SDK 58):

```sh
npm install @bawantharajapaksha/purenative@next
```

Use the explicit `next` tag for a candidate; these versions have outstanding stable-release checks. React and React Native are peer dependencies supplied by the application. Consult the repository's compatibility record before adopting a different combination.

## Source and development

Clone [bawantha/purenative](https://github.com/bawantha/purenative) and run `npm ci`, `npm run check` and `npm run demo` from its root. The example includes persisted tasks, forms, lists, native navigation and theme switching.

## API

| Factory | Native foundation | Main additions |
| --- | --- | --- |
| `Column(children?)`, `Row(children?)`, `Box(children?)` | View | spacing, alignment, centering; Box retains ordinary native View flow |
| `Text(value)` | Text | typography, plain string/number content |
| `Button(label, onPress)` | Pressable + Text | label typography, disabled state and native pressed-state styling |
| `Pressable(children, onPress)` | Pressable | custom content, disabled state and state styling |
| `TextField(value, onChangeText)` | TextInput | controlled value, placeholder, typography and typed native props/refs |
| `Image(source)` | Image | typed source, native image styles and load/error props |
| `Switch(value, onValueChange)` | Switch | controlled value and native props |
| `Loading(props?)` | ActivityIndicator | native size/color/accessibility props |
| `Scroll(children?)` | ScrollView | separate viewport/content styles and native scrolling props/refs |
| `List(data, renderItem, keyExtractor)` | FlatList | typed items, required stable keys, empty/header/footer content and native virtualization |
| `Modal(visible, onRequestClose, children)` | Modal | explicit back/dismiss handling and native presentation props |
| `Native(Component, props, children?)` | Existing React component | typed interoperability, refs, animated styles and React lifecycle |

Styled builders share padding/margin, logical start/end spacing, background, border, size constraints, flex, opacity, `.style()`, `.props()`, `.key()` and `.render()`. Plain styles remain native, component-specific types. Button `.color()` and `.textStyle()` target the label; its `.style()` targets the Pressable. `.stateStyle(({ pressed }) => ...)` merges a native state-specific style over the base style. Use existing native props for platform ripple, focus, hover and loading behavior.

```ts
const title = Text('Reusable').fontSize(24);
const green = title.color('#176A4C'); // title stays unchanged

TextField(name, setName).placeholder('Your name').padding(12);
Scroll([Text('Content')]).contentStyle({ padding: 24, gap: 12 });
List(items, ({ item }) => Text(item.title), item => item.id)
  .empty(Text('No items yet'));
```

## Themes and React interoperability

Create a theme once at module scope. `Provider` and `useTheme` use ordinary React context and hooks. Provider mode can be `light`, `dark` or `system`; the resolved tokens are copied snapshots. See the application for persistent preferences and responsive native layouts.

```ts
import { createElement } from 'react';
import { createTheme, Native, Text } from '@bawantharajapaksha/purenative';

const Theme = createTheme({ light: { ink: '#18382E' }, dark: { ink: '#F0F5EE' } });
function Greeting({ name }: { name: string }) {
  const { theme } = Theme.useTheme();
  return Text(`Hello, ${name}`).color(theme.ink).render();
}
function App() {
  return createElement(Theme.Provider, { mode: 'system' }, Native(Greeting, { name: 'Ada' }).render());
}
```

A builder is a description. Return `.render()` at React component boundaries; nested builders are converted automatically. Existing React elements retain their identity. Mount custom components using `Native(Component, props)` or React `createElement`; React invokes them and owns their state/effects. For stateful list rows, return `Native(RowComponent, { item })` from `renderItem` instead of calling a component function or hooks inside that callback.

`.props()` preserves native events, accessibility and ref types. `Native` also accepts the target component's full style API, including animated values and render props. Required component props remain required; for components with a required `children` prop, pass a normal React node in that prop. Explicit third-argument children override a children prop, following React creation behavior.

Use stable `.key(id)` values for changing ordinary child arrays. `List` requires a key extractor. View containers accept arrays, nested arrays, conditions, builders and React elements; wrap raw text in `Text`. Key warnings are not guaranteed for the outer child array.

## Modifier semantics

Modifiers merge properties into one native style object. Later writes to the **same property** win. Different native properties coexist, and React Native resolves shorthand/axis/edge precedence. Ordered Compose modifier semantics are outside the accepted architecture.

```ts
Box().padding(8).padding(24);             // final padding is 24
Box().background('red').padding(8);       // same appearance as padding then background
Box().paddingHorizontal(8).padding(24);   // retains both native properties
```

Use explicit Box layers for distinct background/padding regions. `.fillMaxSize()` means `{ flex: 1, width: '100%' }` within available flex space. Box does not create automatic overlays. Scroll/List `.padding()` affects the viewport; `.contentStyle()` affects the content container. Nested style patches such as `transform` replace that full property.

Styles and child arrays are copied/frozen, and trusted immutable snapshots are shared across branches. Native props are shallow snapshots; callbacks, refs, item objects and opaque native values retain React's usual caller-ownership rules. Circular plain style objects are rejected. See the runtime semantics documentation in the repository.

## License

[MIT](LICENSE) © 2026 PureNative contributors.
