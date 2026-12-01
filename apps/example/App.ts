import { createElement, useState } from 'react';
import type { ReactElement } from 'react';
import { StatusBar } from 'react-native';
import { initialWindowMetrics, SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Box, Button, Column, Row, Text } from 'purenative';

const colors = {
  paper: '#F6F4EE',
  ink: '#18382E',
  muted: '#52675E',
  accent: '#176A4C',
  pale: '#E1EBE3',
  white: '#FFFFFF',
};

function Counter(): ReactElement {
  const [count, setCount] = useState(0);
  const insets = useSafeAreaInsets();

  return Column([
    createElement(StatusBar, { barStyle: 'dark-content' }),
    Column([
      Text('PureNative')
        .fontSize(32)
        .bold()
        .color(colors.ink)
        .props({ accessibilityRole: 'header' }),
      Text('A counter, written without JSX.')
        .fontSize(17)
        .color(colors.muted),
      Box([
        Text(count)
          .fontSize(72)
          .bold()
          .color(colors.ink)
          .style({ fontVariant: ['tabular-nums'] })
          .props({ testID: 'count', accessibilityLabel: `Count: ${count}`, accessibilityLiveRegion: 'polite' }),
      ]).paddingVertical(24).center(),
      Row([
        Button('Decrease', () => setCount(value => Math.max(0, value - 1)))
          .flex()
          .cornerRadius(12)
          .bold()
          .background(colors.pale)
          .color(colors.ink)
          .disabled(count === 0)
          .opacity(count === 0 ? 0.5 : 1),
        Button('Increase', () => setCount(value => value + 1))
          .flex()
          .cornerRadius(12)
          .bold()
          .background(colors.accent)
          .color(colors.white),
      ]).spacing(12),
      Button('Reset', () => setCount(0))
        .color(colors.ink)
        .disabled(count === 0)
        .opacity(count === 0 ? 0.5 : 1),
      Text('Column · Row · Box · Text · Button')
        .fontSize(13)
        .color(colors.muted)
        .textAlign('center')
        .paddingVertical(12),
    ]).fillMaxWidth().style({ maxWidth: 440 }).spacing(12),
  ])
    .fillMaxSize()
    .background(colors.paper)
    .center()
    .padding(24)
    .style({ paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 })
    .render();
}

export default function App(): ReactElement {
  // Existing React components are interoperable through createElement. React,
  // rather than the builder, owns their hooks, context, state and lifecycle.
  return createElement(SafeAreaProvider, { initialMetrics: initialWindowMetrics }, createElement(Counter));
}
