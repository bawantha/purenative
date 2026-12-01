import { useRef, useState } from 'react';
import type { ComponentRef, ReactElement } from 'react';
import { KeyboardAvoidingView, Platform, TextInput } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Column, Native, Scroll, TextField } from 'purenative';
import { useTasks } from '../context';
import type { RootStack } from '../navigation';
import { AppTheme } from '../theme';
import { useControls } from '../ui';

export default function NewTaskScreen({ navigation }: NativeStackScreenProps<RootStack, 'NewTask'>): ReactElement {
  const { store, saving } = useTasks();
  const { theme } = AppTheme.useTheme();
  const { primary, text, error: errorText, insets } = useControls();
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const titleRef = useRef<ComponentRef<typeof TextInput>>(null);
  const notesRef = useRef<ComponentRef<typeof TextInput>>(null);
  const submit = async () => {
    if (!title.trim()) { setError('Enter a task title.'); titleRef.current?.focus(); return; }
    setError(null);
    try { await store.add(title, notes); navigation.popTo('Tasks'); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not save. Please try again.'); }
  };
  const field = TextField(title, setTitle).fontSize(17).color(theme.ink).padding(14)
    .borderWidth(1).borderColor(error ? theme.error : theme.border).cornerRadius(10).background(theme.surface);
  return Native(KeyboardAvoidingView, {
    style: { flex: 1, backgroundColor: theme.paper },
    ...(Platform.OS === 'ios' ? { behavior: 'padding' as const, keyboardVerticalOffset: 100 } : {}),
  }, [
    Scroll([
      Column([
        text('What needs doing?').fontSize(28).bold().props({ accessibilityRole: 'header' }),
        text('Title').bold(),
        field.placeholder('Give your task a clear title').props({
          ref: titleRef, testID: 'task-title', accessibilityLabel: 'Task title', maxLength: 120,
          placeholderTextColor: theme.placeholder, autoFocus: true, returnKeyType: 'next',
          onSubmitEditing: () => notesRef.current?.focus(), editable: !saving,
        }),
        text('Notes (optional)').bold().paddingTop(12),
        TextField(notes, setNotes).fontSize(17).color(theme.ink).padding(14).minHeight(120)
          .borderWidth(1).borderColor(theme.border).cornerRadius(10).background(theme.surface)
          .props({ ref: notesRef, testID: 'task-notes', accessibilityLabel: 'Task notes', maxLength: 2000, multiline: true,
            textAlignVertical: 'top', placeholder: 'Add a little context', placeholderTextColor: theme.placeholder, editable: !saving }),
        errorText(error),
        primary(saving ? 'Saving task…' : 'Save task', () => { void submit(); }).disabled(saving).props({ testID: 'save-task' }),
        text('Your tasks stay on this device.').fontSize(13).color(theme.muted),
      ]).spacing(14).fillMaxWidth().maxWidth(680).alignSelf('center'),
    ]).flex().contentStyle({ padding: 24, paddingBottom: insets.bottom + 48 }).props({ keyboardShouldPersistTaps: 'handled' }),
  ]).render();
}
