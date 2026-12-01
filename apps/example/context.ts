import { createContext, createElement, useContext, useEffect, useState, useSyncExternalStore } from 'react';
import type { ReactElement, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TaskStore } from './task-store';

const Context = createContext<TaskStore | null>(null);

export function TaskProvider({ children }: { children?: ReactNode }): ReactElement {
  const [store] = useState(() => new TaskStore(AsyncStorage));
  useEffect(() => { void store.start(); }, [store]);
  return createElement(Context.Provider, { value: store }, children);
}

export function useTasks() {
  const store = useContext(Context);
  if (!store) throw new Error('TaskProvider is required.');
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  return { store, ...snapshot };
}
