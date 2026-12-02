import { useState } from 'react';
import type { ReactElement } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Column, Native, Row, Scroll, Switch } from '@bawantharajapaksha/purenative';
import { useTasks } from '../context';
import type { RootStack } from '../navigation';
import { AppTheme } from '../theme';
import { ConfirmDialog, useControls } from '../ui';

export default function TaskDetailsScreen({ navigation, route }: NativeStackScreenProps<RootStack, 'TaskDetails'>): ReactElement {
  const { store, document, saving, error } = useTasks();
  const { theme } = AppTheme.useTheme();
  const { secondary, text, error: errorText, insets } = useControls();
  const [deleting, setDeleting] = useState(false);
  const task = document.tasks.find(item => item.id === route.params.id);
  if (!task) return Column([
    text('This task is no longer here.'), secondary('Back to tasks', () => navigation.popTo('Tasks')),
  ]).fillMaxSize().center().spacing(16).padding(24).render();
  return Scroll([
    Column([
      text(task.title).fontSize(30).bold().props({ accessibilityRole: 'header' }),
      text(task.notes || 'No notes for this task.').color(theme.muted).style({ lineHeight: 26 }).props({ testID: 'task-detail-notes' }),
      Row([
        text(task.done ? 'Completed' : 'Mark complete').flex(),
        Switch(task.done, () => { void store.toggle(task.id).catch(() => {}); })
          .props({ accessibilityLabel: 'Task complete', disabled: saving, trackColor: { true: theme.accent, false: theme.border } }),
      ]).alignItems('center').spacing(16).paddingVertical(16),
      errorText(error),
      secondary('Delete task', () => setDeleting(true)).color(theme.error).disabled(saving).props({ testID: 'delete-task' }),
      Native(ConfirmDialog, {
        visible: deleting, title: 'Delete this task?', message: 'This task will be removed from this device. This cannot be undone.',
        confirmLabel: 'Confirm delete', busy: saving, onCancel: () => setDeleting(false),
        onConfirm: () => { void store.remove(task.id).then(() => { setDeleting(false); navigation.popTo('Tasks'); }).catch(() => setDeleting(false)); },
      }),
    ]).spacing(22).fillMaxWidth().maxWidth(680).alignSelf('center'),
  ]).flex().contentStyle({ padding: 24, paddingBottom: insets.bottom + 48 }).background(theme.paper).render();
}
