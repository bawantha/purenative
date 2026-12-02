import type { ReactElement } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Column, Image, Row, Scroll, Switch } from '@bawantharajapaksha/purenative';
import { useTasks } from '../context';
import type { RootStack } from '../navigation';
import { AppTheme } from '../theme';
import { useControls } from '../ui';

export default function SettingsScreen({ navigation }: NativeStackScreenProps<RootStack, 'Settings'>): ReactElement {
  const { store, document, status, saving, error } = useTasks();
  const { theme, mode } = AppTheme.useTheme();
  const { secondary, text, error: errorText, insets } = useControls();
  return Scroll([
    Column([
      text('Make it yours').fontSize(28).bold().props({ accessibilityRole: 'header' }),
      Row([
        text('Dark mode').flex(),
        Switch(mode === 'dark', enabled => { void store.setTheme(enabled ? 'dark' : 'light').catch(() => {}); })
          .props({ accessibilityLabel: 'Dark mode', testID: 'dark-mode', disabled: saving || status !== 'ready', trackColor: { true: theme.accent, false: theme.border } }),
      ]).spacing(16).alignItems('center').paddingVertical(12),
      secondary('Use device theme', () => { void store.setTheme('system').catch(() => {}); })
        .disabled(saving || status !== 'ready').props({ accessibilityState: { selected: document.theme === 'system' } }),
      text(`Appearance: ${document.theme}`).fontSize(14).color(theme.muted).props({ testID: 'theme-setting' }),
      errorText(error),
      text('Built with PureNative').fontSize(22).bold().paddingTop(20),
      text('This app uses fluent TypeScript, standard React hooks and native React Navigation. Tasks and preferences are stored locally; there is no account or cloud sync.').color(theme.muted),
      secondary('Counter demo', () => navigation.navigate('Counter')),
      Image(require('../assets/counter.png')).width('100%').height(180).props({ resizeMode: 'contain', accessibilityLabel: 'Screenshot of the original PureNative counter' }),
      text('The original counter example.').fontSize(13).color(theme.muted),
    ]).spacing(16).fillMaxWidth().maxWidth(680).alignSelf('center'),
  ]).flex().contentStyle({ padding: 24, paddingBottom: insets.bottom + 48 }).background(theme.paper).render();
}
