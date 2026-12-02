import { useEffect } from 'react';
import type { ReactElement } from 'react';
import { AccessibilityInfo } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Box, Button, Modal, Row, Scroll, Text } from '@bawantharajapaksha/purenative';
import { AppTheme } from './theme';

export function useControls() {
  const { theme } = AppTheme.useTheme();
  const insets = useSafeAreaInsets();
  return {
    insets,
    primary: (label: string, onPress: () => void) => Button(label, onPress)
      .background(theme.accent).color(theme.onAccent).cornerRadius(12).bold()
      .stateStyle(({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })),
    secondary: (label: string, onPress: () => void) => Button(label, onPress)
      .background(theme.pale).color(theme.ink).cornerRadius(12)
      .stateStyle(({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })),
    text: (value: string | number) => Text(value).fontSize(16).color(theme.ink),
    error: (value: string | null) => value
      ? Text(value).fontSize(15).color(theme.error).props({ accessibilityRole: 'alert', accessibilityLiveRegion: 'polite' })
      : null,
  };
}

export function ConfirmDialog({ visible, title, message, confirmLabel, busy, onCancel, onConfirm }: {
  visible: boolean; title: string; message: string; confirmLabel: string; busy: boolean;
  onCancel: () => void; onConfirm: () => void;
}): ReactElement {
  const { theme } = AppTheme.useTheme();
  const { primary, secondary, text } = useControls();
  useEffect(() => { if (visible) AccessibilityInfo.announceForAccessibility(title); }, [visible, title]);
  return Modal(visible, () => { if (!busy) onCancel(); }, [
    Box([
      Scroll([
        text(title).fontSize(22).bold().props({ accessibilityRole: 'header' }),
        text(message).color(theme.muted),
        Row([
          secondary('Cancel', onCancel).flex().disabled(busy),
          primary(confirmLabel, onConfirm).flex().disabled(busy),
        ]).spacing(12).marginVertical(8),
      ]).contentStyle({ padding: 24, gap: 16 }).style({ flexGrow: 0, flexShrink: 1 })
        .maxHeight('90%').background(theme.surface).cornerRadius(16).fillMaxWidth().maxWidth(440)
        .props({ role: 'dialog', accessibilityLabel: title, accessibilityViewIsModal: true }),
    ]).fillMaxSize().center().padding(24).background('rgba(0,0,0,0.55)'),
  ]).props({ transparent: true, animationType: 'fade' }).render();
}
