# Runtime and modifier semantics

PureNative builds immutable descriptions, then uses React `createElement` to emit ordinary React Native elements, including views, text, inputs, lists and interaction controls. There is no custom renderer, hook dispatcher, compiler, native module or component function invocation. A user component returns a React element by calling `.render()` on its root description. Description construction never runs child component functions.

The accepted production direction is to preserve React Native behavior through a cleaner TypeScript interface. Native style merging remains the modifier contract. Separate layout regions use explicit containers. Feature proposals inspired by Compose, SwiftUI or Flutter must fit that contract; matching those frameworks' ordered modifier or layout behavior is outside this direction. See the [production roadmap](roadmap.md).

React continues to own hook state, scheduling, context, effects and cleanup. Keeping component types and keys stable preserves their identity across description reconstruction. `toReact` recursively converts builders and arrays while returning existing React elements by reference. Context providers, third-party components, `memo` and ref-capable components use ordinary `createElement` interoperability.

## Identity and children

Layout children are snapshotted. Each outer sequence is passed as child arguments to `createElement`; nested arrays retain their React array behavior. We cannot tell a literal sequence from the result of `.map()`. Consequently React's missing-key warning is not guaranteed for an outer array. **Always provide stable keys for a changing collection**, using `.key(id)` on builders or `{ key: id }` in `createElement`. Index-based identity is unsuitable for reordered stateful rows.

No wrappers or component definitions are created during conversion. A Box around a component is an explicit View. Do not introduce a new custom component function inside a parent render: React sees that as a new type and remounts it, just as it does in JSX.

Native View children exclude raw text at the TypeScript boundary; use `Text(value)`. A caller-provided React element or fragment can still contain invalid native children, so React Native's ordinary validation still applies.

## Styles are property merges

Every fluent call returns a new description of the same concrete builder type. Styles are a shallow merge of property names. Repeating a property replaces its value; different properties coexist. Nested style values are replaced, not recursively merged. For example, a later `transform` replaces the full transform array.

```ts
Box().style({ transform: [{ scale: 2 }] })
  .style({ transform: [{ translateX: 8 }] });
// final transform: [{ translateX: 8 }]
```

All modifiers target the same native element. `background().padding()` and `padding().background()` therefore yield the same layout. Native shorthand properties such as `padding`, `paddingHorizontal` and `paddingLeft` have native precedence; chain order does not erase the more specific property. The same caveat applies to dimensions and constraints (`width`, `minWidth`, `maxWidth`), margins and flex properties. Use explicit final native values or separate Box layers for distinct layout regions.

`.center()` writes `alignItems: 'center'` and `justifyContent: 'center'` at once; a subsequent `.alignItems('stretch')` changes only the first. `.fillMaxSize()` writes `flex: 1` and `width: '100%'`; a subsequent `.width(200)` changes only the width. `.spacing()` writes native `gap`, not child margins. `.props()` merges native props shallowly; a later accessibilityState object replaces the earlier one. Button conversion additionally mirrors a non-null `disabled` value into accessibilityState while preserving its other fields.

## Immutability boundary

Builder objects, their internal state, child arrays, and plain style objects/arrays are copied and frozen. Input style objects are not frozen. Each `.render()` returns a new React element and outer style object; changing that returned outer style cannot affect the builder. Its nested plain styles remain frozen snapshots.

Native props are shallow snapshots, and existing React elements retain their identity. Nested native prop objects, callback closures, refs and opaque native/animated values are not recursively cloned or frozen. This is intentional: cloning an Animated.Value or freezing a ref breaks its owner. Treat these values with React's usual immutability rules. Circular plain style objects are rejected with a descriptive error.

The runtime does not memoize descriptions, cache elements or infer stable keys. Reconstruct chains inside React render to capture fresh state; use functional state updates when appropriate. Do not keep a permanently cached description with callbacks that close over stale state.

## Accessibility and native parity

Text forwards native accessibility props and supports normal platform font scaling. Button defaults to the button accessibility role, a 44-point minimum height and centered plain text, with no brand color. Its typography targets the child Text. Native disabled behavior and metadata are wired, but visual disabled treatment, loading feedback, focus/pressed styling and Android ripple options belong to the caller via supported props or direct native interoperability.

The Expo example uses safe-area-context, live count announcements, large controls and functional state updates. Browser checks validate behavior through React Native Web; they do not certify iOS/Android screen readers, fonts, native layout or gesture behavior.

Reference: React's [`createElement`](https://react.dev/reference/react/createElement) API creates elements without JSX. Expo's [SDK reference](https://docs.expo.dev/versions/latest/) describes SDK/React Native version coupling; the actual example versions are pinned in its manifest and lockfile.

## Expanded controls

TextField and Switch are controlled; their state belongs in React components. Image and Loading forward native source/load/accessibility or size/color props. Scroll and List keep viewport styles separate from content-container styles. List requires an explicit key extractor and delegates virtualization to FlatList. Its data array is snapshotted, while item objects remain caller-owned values. Use `Native(RowComponent, props)` for hook-using rows; renderItem itself is a native render callback.

Pressable and Button `.stateStyle()` callbacks are passed to the native Pressable boundary and merged over base styles for the current pressed state. They are not evaluated during description construction. Label typography remains separate on Button. Modal requires an onRequestClose callback and keeps native presentation semantics.

`Native` creates standard React elements without invoking component functions. It accepts full typed native/component props, including refs, animated styles and render props, and can convert an explicit builder child sequence. Native prop snapshots remain shallow. React providers, custom stateful components and navigation integrations keep their ordinary lifecycles.

`createTheme` is called at module scope. Its Provider and hook use React context; the provider resolves light/dark/system mode and supplies copied token snapshots. Call the hook inside a React component, then construct builders from its tokens.
