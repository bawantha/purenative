import { createContext, createElement, useContext, useMemo } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { copyStyle } from './style';

export type ThemeMode = 'system' | 'light' | 'dark';
export type ThemeProviderProps = { readonly mode?: ThemeMode; readonly children?: ReactNode };
export type ThemeValue<T> = { readonly theme: Readonly<T>; readonly mode: 'light' | 'dark' };

/** Call once at module scope. Context and hooks remain ordinary React APIs. */
export function createTheme<T extends object>(themes: { readonly light: T; readonly dark: T }): {
  Provider: (props: ThemeProviderProps) => ReactElement;
  useTheme: () => ThemeValue<T>;
} {
  const light = copyStyle(themes.light);
  const dark = copyStyle(themes.dark);
  const Context = createContext<ThemeValue<T> | null>(null);

  function Provider({ mode = 'system', children }: ThemeProviderProps): ReactElement {
    const system = useColorScheme();
    const resolved = mode === 'system' ? (system === 'dark' ? 'dark' : 'light') : mode;
    const value = useMemo(() => Object.freeze({ theme: resolved === 'dark' ? dark : light, mode: resolved }), [resolved]);
    return createElement(Context.Provider, { value }, children);
  }

  function useTheme(): ThemeValue<T> {
    const value = useContext(Context);
    if (value === null) throw new Error('PureNative useTheme must be used inside its matching theme Provider.');
    return value;
  }
  return Object.freeze({ Provider, useTheme });
}
