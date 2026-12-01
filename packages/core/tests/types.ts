/** Compiled by `npm run typecheck`; every expected error is part of the API contract. */
import { createElement, createRef } from 'react';
import type { ComponentRef } from 'react';
import { View } from 'react-native';
import { Box, Button, Column, Row, Text, toReact } from '../src/index.js';
import type { Child, LayoutBuilder, TextBuilder } from '../src/index.js';
import { Image, List, Native, Scroll, Switch, TextField } from '../src/index.js';

const text: TextBuilder = Text('Hello').fontSize(24).bold().padding(8).props({ numberOfLines: 2 });
const layout: LayoutBuilder = Row([text]).spacing(8).center().padding(16);
const child: Child = createElement(View);
Column([layout, child, null, false, [Text(42)]]).props({ ref: createRef<ComponentRef<typeof View>>() }).render();
Button('Save', event => { event.stopPropagation(); }).disabled().color('white').textStyle({ fontSize: 18 });
toReact([text, child]);

// @ts-expect-error layout builders do not expose typography
Column().fontSize(12);
// @ts-expect-error text builders do not expose child-layout spacing
Text('A').spacing(12);
// @ts-expect-error native layout styles reject text-only properties
Box().style({ fontSize: 12 });
// @ts-expect-error font size must be numeric
Text('A').fontSize('large');
// @ts-expect-error React Native alignment values are checked
Row().alignItems('middle');
// @ts-expect-error raw strings cannot be children of a native View
Column(['use Text instead']);
// @ts-expect-error callbacks are not children; use createElement for components
Column([() => Text('A').render()]);
// @ts-expect-error render() is required at a React component boundary
createElement(View, null, Text('A'));
// @ts-expect-error button needs a press handler
Button('Save');
// @ts-expect-error use style modifiers, not props.style
Text('A').props({ style: { fontSize: 12 } });
// @ts-expect-error button layout styles are separate from label styles
Button('Save', () => {}).style({ color: 'red' });
// @ts-expect-error the native props escape hatch remains typed
Box().props({ madeUpProp: true });

TextField('', value => value.toUpperCase()).placeholder('Title').props({ ref: createRef<ComponentRef<typeof import('react-native').TextInput>>() });
Scroll([Text('Content')]).contentStyle({ gap: 12 }).props({ keyboardShouldPersistTaps: 'handled' });
List([{ id: 'one', title: 'One' }], ({ item }) => Text(item.title), item => item.id).props({ initialNumToRender: 10 });
function Custom(props: { title: string }) { return Text(props.title).render(); }
Native(Custom, { title: 'Typed' }).props({ title: 'Updated' }).render();
// @ts-expect-error custom component required props remain required
Native(Custom, {});
// @ts-expect-error custom component props stay typed
Native(Custom, { title: 12 });
// @ts-expect-error list keys must be deliberately provided
List([1], ({ item }) => Text(item));
// @ts-expect-error item inference is retained
List([{ id: 'a' }], ({ item }) => Text(item.unknownField), item => item.id);
// @ts-expect-error text input uses a string, not a number
TextField(42, () => {});
// @ts-expect-error native switch props reject text input props
Switch(false, () => {}).props({ multiline: true });
// @ts-expect-error image props reject text input props
Image({ uri: 'https://example.com/image.png' }).props({ secureTextEntry: true });
