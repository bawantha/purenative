import { Component, createElement } from 'react';
import type { PropsWithChildren, ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

/** Recover from a screen-render failure without clearing persisted user data. */
export class AppErrorBoundary extends Component<PropsWithChildren, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError(): { failed: boolean } { return { failed: true }; }
  render(): ReactNode {
    if (!this.state.failed) return this.props.children;
    return createElement(View, { style: { flex: 1, justifyContent: 'center', padding: 24, gap: 20, backgroundColor: '#F6F4EE' } },
      createElement(Text, { accessibilityRole: 'header', style: { color: '#18382E', fontSize: 24, fontWeight: '700' } }, 'The screen could not be opened.'),
      createElement(Text, { style: { color: '#52675E', fontSize: 17 } }, 'Your saved tasks have not been cleared. Try opening the app again.'),
      createElement(Pressable, {
        accessibilityRole: 'button', onPress: () => this.setState({ failed: false }),
        style: { minHeight: 48, padding: 14, backgroundColor: '#176A4C', borderRadius: 12, alignItems: 'center' },
      }, createElement(Text, { style: { color: 'white', fontSize: 17, fontWeight: '700' } }, 'Try again')),
    );
  }
}
