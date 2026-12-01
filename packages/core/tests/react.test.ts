import { createContext, createElement, createRef, Fragment, useContext, useEffect, useState } from 'react';
import type { ComponentRef, ReactElement } from 'react';
import type { View } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Box, Button, Column, Text } from '../src/index.js';

describe('React integration (real React Native Web hosts)', () => {
  it('updates a counter through hooks and respects a disabled Pressable', () => {
    function Counter(): ReactElement {
      const [count, setCount] = useState(0);
      return Column([
        Text(`Count: ${count}`),
        Button('Increment', () => setCount(value => value + 1)),
        Button('Reset', () => setCount(0)).disabled(count === 0),
      ]).render();
    }
    render(createElement(Counter));
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByText('Count: 0')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Increment' }));
    fireEvent.click(screen.getByRole('button', { name: 'Increment' }));
    expect(screen.getByText('Count: 2')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByText('Count: 0')).toBeTruthy();
  });

  it('does not execute a disabled handler', () => {
    const onPress = vi.fn();
    render(Button('Disabled', onPress).disabled().render());
    fireEvent.click(screen.getByRole('button', { name: 'Disabled' }));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('preserves custom component identity, state, context, effects and cleanup across renders', () => {
    const Language = createContext('default');
    const mount = vi.fn();
    const cleanup = vi.fn();
    const invoked = vi.fn();

    function Stateful({ id }: { id: string }): ReactElement {
      invoked();
      const [count, setCount] = useState(0);
      const language = useContext(Language);
      useEffect(() => { mount(id); return () => { cleanup(id); }; }, [id]);
      return Button(`${language}:${id}:${count}`, () => setCount(value => value + 1)).render();
    }

    function Tree({ ids }: { ids: readonly string[] }): ReactElement {
      return createElement(Language.Provider, { value: 'en' },
        Column(ids.map(id => Box([
          createElement(Stateful, { id }),
        ]).key(id))).render());
    }

    const description = Column([createElement(Stateful, { id: 'not-mounted' })]);
    description.render();
    expect(invoked).not.toHaveBeenCalled();

    const view = render(createElement(Tree, { ids: ['a', 'b'] }));
    fireEvent.click(screen.getByRole('button', { name: 'en:a:0' }));
    view.rerender(createElement(Tree, { ids: ['b', 'a'] }));
    expect(screen.getByRole('button', { name: 'en:a:1' })).toBeTruthy();
    expect(mount).toHaveBeenCalledTimes(2);
    expect(cleanup).not.toHaveBeenCalled();
    view.rerender(createElement(Tree, { ids: ['a'] }));
    expect(cleanup).toHaveBeenCalledWith('b');
    view.unmount();
    expect(cleanup).toHaveBeenCalledWith('a');
    expect(cleanup).toHaveBeenCalledTimes(2);
  });

  it('supports existing native elements, fragments and conditional builder children', () => {
    const visible = true;
    render(Column([
      Text('First'), visible && Text('Second'), false, null,
      createElement(Fragment, null, Text('Native fragment').render()),
    ]).render());
    expect(screen.getByText('First')).toBeTruthy();
    expect(screen.getByText('Second')).toBeTruthy();
    expect(screen.getByText('Native fragment')).toBeTruthy();
  });

  it('passes native refs through to the host', () => {
    const ref = createRef<ComponentRef<typeof View>>();
    const view = render(Box().props({ ref }).render());
    expect(ref.current).not.toBeNull();
    view.unmount();
    expect(ref.current).toBeNull();
  });
});
