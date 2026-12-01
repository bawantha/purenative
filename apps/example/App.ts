import { createElement } from 'react';
import type { ReactElement } from 'react';
import { StatusBar } from 'react-native';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { initialWindowMetrics, SafeAreaProvider } from 'react-native-safe-area-context';
import { Button } from 'purenative';
import { TaskProvider, useTasks } from './context';
import type { RootStack } from './navigation';
import { AppTheme } from './theme';
import Tasks from './screens/Tasks';
import NewTask from './screens/NewTask';
import TaskDetails from './screens/TaskDetails';
import Settings from './screens/Settings';
import Counter from './screens/Counter';
import { AppErrorBoundary } from './ErrorBoundary';

const Stack = createNativeStackNavigator<RootStack>();

function Navigation(): ReactElement {
  const { theme, mode } = AppTheme.useTheme();
  const navigationTheme = {
    ...(mode === 'dark' ? DarkTheme : DefaultTheme),
    colors: { ...(mode === 'dark' ? DarkTheme.colors : DefaultTheme.colors),
      primary: theme.accent, background: theme.paper, card: theme.paper, text: theme.ink, border: theme.border },
  };
  const screens = [
    createElement(Stack.Screen<'Tasks'>, { key: 'Tasks', name: 'Tasks', component: Tasks, options: ({ navigation }) => ({
      title: 'PureNative Tasks',
      headerRight: () => Button('Settings', () => navigation.navigate('Settings')).color(theme.ink).padding(8).render(),
    }) }),
    createElement(Stack.Screen<'NewTask'>, { key: 'NewTask', name: 'NewTask', component: NewTask, options: { title: 'New task' } }),
    createElement(Stack.Screen<'TaskDetails'>, { key: 'TaskDetails', name: 'TaskDetails', component: TaskDetails, options: { title: 'Task details' } }),
    createElement(Stack.Screen<'Settings'>, { key: 'Settings', name: 'Settings', component: Settings, options: { title: 'Settings' } }),
    createElement(Stack.Screen<'Counter'>, { key: 'Counter', name: 'Counter', component: Counter, options: { title: 'Counter demo' } }),
  ];
  const navigator = createElement(Stack.Navigator, {
    screenOptions: { contentStyle: { backgroundColor: theme.paper } }, children: screens,
  });
  return createElement(SafeAreaProvider, { initialMetrics: initialWindowMetrics },
    createElement(StatusBar, { barStyle: mode === 'dark' ? 'light-content' : 'dark-content' }),
    createElement(NavigationContainer<RootStack>, {
      theme: navigationTheme, children: navigator,
      linking: { prefixes: ['purenative://'], config: { initialRouteName: 'Tasks', screens: {
        Tasks: '', NewTask: 'new', TaskDetails: 'task/:id', Settings: 'settings', Counter: 'counter',
      } } },
    }),
  );
}

function ThemedApp(): ReactElement {
  const { document } = useTasks();
  return createElement(AppTheme.Provider, { mode: document.theme }, createElement(Navigation));
}

export default function App(): ReactElement {
  return createElement(AppErrorBoundary, null, createElement(TaskProvider, null, createElement(ThemedApp)));
}
