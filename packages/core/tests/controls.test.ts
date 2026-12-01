import { createElement, createRef, useEffect, useState } from 'react';
import type { ComponentRef, ReactElement } from 'react';
import { TextInput } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Box, Button, Column, createTheme, Image, List, Loading, Modal, Native, Pressable, Scroll, Switch, Text, TextField } from '../src/index';

const elementProps = (element: ReactElement) => element.props as Record<string, unknown>;

describe('practical native controls', () => {
  it('keeps text input controlled and forwards a typed focus ref', () => {
    const ref = createRef<ComponentRef<typeof TextInput>>();
    function Form(): ReactElement {
      const [value, setValue] = useState('');
      return Column([
        TextField(value, setValue).placeholder('Title').props({ ref, accessibilityLabel: 'Title' }),
        Text(`Value: ${value}`),
      ]).render();
    }
    render(createElement(Form));
    fireEvent.change(screen.getByRole('textbox', { name: 'Title' }), { target: { value: 'Typed' } });
    expect(screen.getByText('Value: Typed')).toBeTruthy();
    ref.current?.focus();
    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Title' }));
  });

  it('forwards switch values and disabled state to the native control', () => {
    const change = vi.fn();
    const view = render(Switch(false, change).props({ accessibilityLabel: 'Complete' }).render());
    const control = screen.getByRole('switch', { name: 'Complete' });
    fireEvent.click(control);
    expect(change).toHaveBeenCalledWith(true);
    view.rerender(Switch(true, change).props({ disabled: true, accessibilityLabel: 'Complete' }).render());
    expect((control as HTMLInputElement).checked).toBe(true);
    expect((control as HTMLInputElement).disabled).toBe(true);
  });

  it('keeps scroll viewport and content styles distinct and immutable', () => {
    const base = Scroll([Text('Inside')]).padding(12).contentStyle({ gap: 8 });
    const derived = base.contentStyle({ padding: 20 }).horizontal();
    expect(elementProps(base.render()).contentContainerStyle).toEqual({ gap: 8 });
    expect(elementProps(derived.render()).style).toEqual({ padding: 12 });
    expect(elementProps(derived.render()).contentContainerStyle).toEqual({ gap: 8, padding: 20 });
    expect(elementProps(derived.render()).horizontal).toBe(true);
  });

  it('uses native virtualization and snapshots the item sequence', () => {
    const data = [{ id: 'a', title: 'A' }];
    const item = vi.fn(({ item }: { item: { id: string; title: string } }) => Text(item.title));
    const list = List(data, item, entry => entry.id).empty(Text('Empty')).contentStyle({ padding: 8 });
    data.push({ id: 'b', title: 'B' });
    expect(item).not.toHaveBeenCalled();
    const props = elementProps(list.render());
    expect(props.data).toHaveLength(1);
    expect((props.keyExtractor as (value: { id: string }) => string)({ id: 'stable' })).toBe('stable');
    render(list.render());
    expect(screen.getByText('A')).toBeTruthy();
    expect(screen.queryByText('B')).toBeNull();
  });

  it('renders empty-list content and preserves keyed item component state when reordered', () => {
    function Item({ id }: { id: string }): ReactElement {
      const [count, setCount] = useState(0);
      return Button(`${id}:${count}`, () => setCount(value => value + 1)).render();
    }
    const row = ({ item }: { item: string }) => Native(Item, { id: item });
    const view = render(List(['a', 'b'], row, id => id).render());
    fireEvent.click(screen.getByRole('button', { name: 'a:0' }));
    view.rerender(List(['b', 'a'], row, id => id).render());
    expect(screen.getByRole('button', { name: 'a:1' })).toBeTruthy();
    view.rerender(List([], row, id => id).empty(Text('Empty list')).render());
    expect(screen.getByText('Empty list')).toBeTruthy();
  });

  it('invokes state-style callbacks at the native boundary and retains base styles', () => {
    const dynamic = vi.fn(({ pressed }: { pressed: boolean }) => ({ opacity: pressed ? 0.5 : 1 }));
    const builder = Button('Press', () => {}).padding(16).stateStyle(dynamic).color('white');
    expect(dynamic).not.toHaveBeenCalled();
    const style = elementProps(builder.render()).style as (state: { pressed: boolean }) => object;
    expect(style({ pressed: true })).toMatchObject({ padding: 16, opacity: 0.5 });
    expect(style({ pressed: false })).toMatchObject({ opacity: 1 });
    expect(elementProps(Pressable([Text('Custom')], () => {}).stateStyle(dynamic).render()).style).toBeTypeOf('function');
  });

  it('mounts arbitrary React components without calling them during description conversion', () => {
    const mount = vi.fn();
    const cleanup = vi.fn();
    function Custom({ title }: { title: string }): ReactElement {
      useEffect(() => { mount(); return cleanup; }, []);
      return Text(title).render();
    }
    const base = Native(Custom, { title: 'Before' });
    const updated = base.props({ title: 'After' }).key('custom');
    updated.render();
    expect(mount).not.toHaveBeenCalled();
    const view = render(updated.render());
    expect(screen.getByText('After')).toBeTruthy();
    expect(elementProps(base.render()).title).toBe('Before');
    view.unmount();
    expect(cleanup).toHaveBeenCalledTimes(1);
  });

  it('forwards image, indicator and modal props without introducing new wrappers', () => {
    const source = { uri: 'https://example.com/photo.png' };
    expect(elementProps(Image(source).width(80).height(40).render()).source).toBe(source);
    expect(elementProps(Loading({ size: 'large', color: 'green' }).render()).size).toBe('large');
    const close = vi.fn();
    const modal = Modal(true, close, [Text('Confirm')]).props({ transparent: true }).render();
    expect(elementProps(modal)).toMatchObject({ visible: true, transparent: true, onRequestClose: close });
  });
});

describe('theme contexts and immutable snapshots', () => {
  it('updates tokens through React context without remounting child components', () => {
    const tokens = { light: { ink: '#111111' }, dark: { ink: '#ffffff' } };
    const Theme = createTheme(tokens);
    const mount = vi.fn();
    function Label(): ReactElement {
      const { theme, mode } = Theme.useTheme();
      useEffect(mount, []);
      return Text(`${mode}:${theme.ink}`).render();
    }
    const view = render(createElement(Theme.Provider, { mode: 'light' }, createElement(Label)));
    tokens.dark.ink = 'changed outside';
    view.rerender(createElement(Theme.Provider, { mode: 'dark' }, createElement(Label)));
    expect(screen.getByText('dark:#ffffff')).toBeTruthy();
    expect(mount).toHaveBeenCalledTimes(1);
  });

  it('copies nested values even when the caller freezes only the outer object', () => {
    const transforms = [{ scale: 1 }];
    const input = Object.freeze({ transform: transforms });
    const builder = Box().style(input);
    transforms[0]!.scale = 9;
    expect(elementProps(builder.render()).style).toEqual({ transform: [{ scale: 1 }] });
  });

  it('structurally shares trusted nested snapshots while isolating modifier branches', () => {
    const base = Box().style({ transform: [{ scale: 1 }] });
    const branch = base.padding(8).background('red');
    const first = elementProps(base.render()).style as { transform: unknown };
    const second = elementProps(branch.render()).style as { transform: unknown };
    expect(first.transform).toBe(second.transform);
    expect(first).not.toBe(second);
  });
});
