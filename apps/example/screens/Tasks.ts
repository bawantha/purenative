import { useState } from 'react';
import type { ReactElement } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Column, List, Loading, Native, Pressable, Row, Switch, Text } from '@bawantharajapaksha/purenative';
import { useTasks } from '../context';
import type { RootStack } from '../navigation';
import { AppTheme } from '../theme';
import { ConfirmDialog, useControls } from '../ui';

export default function TasksScreen({ navigation }: NativeStackScreenProps<RootStack, 'Tasks'>): ReactElement {
  const { store, document, status, error, saving } = useTasks();
  const { theme } = AppTheme.useTheme();
  const { primary, secondary, text, error: errorText, insets } = useControls();
  const [filter, setFilter] = useState<'all' | 'open' | 'done'>('all');
  const [resetting, setResetting] = useState(false);
  const tasks = document.tasks.filter(task => filter === 'all' || (filter === 'done' ? task.done : !task.done));
  const open = document.tasks.filter(task => !task.done).length;

  if (status === 'loading') return Column([
    Loading({ color: theme.accent, accessibilityLabel: 'Loading saved tasks' }), text('Loading your tasks…'),
  ]).fillMaxSize().center().spacing(16).background(theme.paper).render();

  if (status === 'error') return Column([
    text('Your saved data needs attention').fontSize(24).bold(), errorText(error),
    primary('Retry loading', () => { void store.start(); }),
    secondary('Reset local data', () => setResetting(true)),
    Native(ConfirmDialog, {
      visible: resetting, title: 'Reset local data?', message: 'This replaces saved tasks and preferences with the sample data. This cannot be undone.',
      confirmLabel: 'Confirm reset', busy: saving, onCancel: () => setResetting(false),
      onConfirm: () => { void store.reset().then(() => setResetting(false)).catch(() => {}); },
    }),
  ]).fillMaxSize().center().padding(24).spacing(20).background(theme.paper).render();

  const header = Column([
      text('Your tasks').fontSize(30).bold().props({ accessibilityRole: 'header' }),
      text(`${open} open · ${document.tasks.length - open} done`).color(theme.muted)
        .props({ accessibilityLiveRegion: 'polite', testID: 'task-summary' }),
      Row((['all', 'open', 'done'] as const).map(value => secondary(
        value === 'all' ? 'All' : value === 'open' ? 'Open' : 'Done', () => setFilter(value),
      ).key(value).flex().props({ accessibilityState: { selected: filter === value } })
        .borderWidth(filter === value ? 2 : 0).borderColor(theme.accent))).spacing(8).marginVertical(12),
    ]).paddingTop(24).spacing(8);

  return Column([

    List(tasks, ({ item }) => Row([
      Pressable([
        text(item.title).bold().style({ textDecorationLine: item.done ? 'line-through' : 'none' }),
        item.notes ? Text(item.notes).fontSize(14).color(theme.muted).props({ numberOfLines: 2 }) : null,
      ], () => navigation.navigate('TaskDetails', { id: item.id }))
        .flex().paddingVertical(18).props({ accessibilityLabel: `Open ${item.title}` })
        .stateStyle(({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })),
      Switch(item.done, () => { void store.toggle(item.id).catch(() => {}); })
        .props({ accessibilityLabel: `Complete ${item.title}`, disabled: saving, trackColor: { true: theme.accent, false: theme.border } }),
    ]).alignItems('center').spacing(16).borderWidth(0).style({ borderBottomWidth: 1, borderBottomColor: theme.border }), item => item.id)
      .flex().header(header).contentStyle({ paddingHorizontal: 24, paddingBottom: 20 })
      .props({ keyboardShouldPersistTaps: 'handled', testID: 'task-list' })
      .empty(Column([text('No tasks here yet.').bold(), text('Add a task, or choose another filter.').color(theme.muted)])
        .spacing(8).paddingVertical(32)),
    Column([
      errorText(error),
      primary('Add task', () => navigation.navigate('NewTask')).disabled(saving).props({ testID: 'add-task' }),
      text(saving ? 'Saving…' : 'Saved on this device').fontSize(13).color(theme.muted)
        .props({ accessibilityLiveRegion: 'polite', testID: 'save-status' }),
    ]).spacing(12).paddingHorizontal(24).paddingTop(12).paddingBottom(insets.bottom + 16),
  ]).fillMaxSize().maxWidth(760).alignSelf('center').background(theme.paper).render();
}
