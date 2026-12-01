import { createElement, isValidElement } from 'react';
import type { ReactElement } from 'react';
import { Text as NativeText, View } from 'react-native';
import { describe, expect, it } from 'vitest';
import { Box, Button, Column, isBuilder, Row, Text, toReact } from '../src/index.js';

function props(element: ReactElement): Record<string, unknown> {
  return element.props as Record<string, unknown>;
}

describe('immutable builders', () => {
  it('branches a reusable builder without changing the original', () => {
    const base = Text('Hello').fontSize(20);
    const red = base.color('red').padding(8);
    const blue = base.color('blue').bold();
    expect(base).not.toBe(red);
    expect(props(base.render()).style).toEqual({ fontSize: 20 });
    expect(props(red.render()).style).toEqual({ fontSize: 20, color: 'red', padding: 8 });
    expect(props(blue.render()).style).toEqual({ fontSize: 20, color: 'blue', fontWeight: '700' });
    expect(Object.isFrozen(base)).toBe(true);
  });

  it('snapshots caller-owned nested style objects without freezing the caller', () => {
    const transform = [{ scale: 1 }];
    const style = { transform, shadowOffset: { width: 2, height: 3 } };
    const builder = Box().style(style);
    transform[0]!.scale = 7;
    style.shadowOffset.width = 9;
    expect(props(builder.render()).style).toEqual({
      transform: [{ scale: 1 }], shadowOffset: { width: 2, height: 3 },
    });
    expect(Object.isFrozen(style)).toBe(false);
  });

  it('snapshots child arrays and native prop containers', () => {
    const children = [Text('First')];
    const nested = [children];
    const nativeProps = { testID: 'before' };
    const builder = Column(nested).props(nativeProps);
    children.push(Text('Later'));
    nativeProps.testID = 'after';
    const elementProps = props(builder.render());
    expect(elementProps.testID).toBe('before');
    expect((elementProps.children as ReactElement[])).toHaveLength(1);
  });

  it('keeps returned outer styles independent of later renders', () => {
    const builder = Text('Hi').padding(12);
    (props(builder.render()).style as { padding: number }).padding = 99;
    expect(props(builder.render()).style).toEqual({ padding: 12 });
  });
});

describe('conversion and modifier semantics', () => {
  it('uses native elements and preserves React elements without invoking components', () => {
    const native = createElement(NativeText, null, 'native');
    expect(toReact(native)).toBe(native);
    expect(toReact(Text('dsl'))).toHaveProperty('type', NativeText);
    expect(Column().render().type).toBe(View);
    expect(isValidElement(Text('Hello'))).toBe(false);
    expect(isBuilder(Text('Hello'))).toBe(true);
    expect(isBuilder({ render() {} })).toBe(false);
  });

  it('converts nested arrays and conditional children', () => {
    const native = createElement(NativeText, { key: 'native' }, 'native');
    const result = toReact([Text('A').key('a'), [native, false, null, undefined]]);
    expect((result as unknown[])[1]).toEqual([native, false, null, undefined]);
    expect(((result as ReactElement[])[0])?.key).toBe('a');
  });

  it('sets layout defaults without a hidden wrapper tree', () => {
    expect(props(Column().spacing(16).center().render()).style).toEqual({
      flexDirection: 'column', gap: 16, alignItems: 'center', justifyContent: 'center',
    });
    expect(props(Row().render()).style).toEqual({ flexDirection: 'row' });
    expect(props(Box().render()).style).toEqual({});
  });

  it('lets later writes replace the same native property', () => {
    expect(props(Box().padding(8).padding(24).render()).style).toEqual({ padding: 24 });
    expect(props(Text('A').style({ fontSize: 10 }).fontSize(18).render()).style).toEqual({ fontSize: 18 });
    expect(props(Box().center().alignItems('stretch').render()).style).toEqual({
      alignItems: 'stretch', justifyContent: 'center',
    });
  });

  it('leaves shorthand/axis precedence to React Native instead of inventing Compose ordering', () => {
    const first = Box().padding(24).paddingHorizontal(8);
    const second = Box().paddingHorizontal(8).padding(24);
    expect(props(first.render()).style).toEqual(props(second.render()).style);
    expect(props(first.render()).style).toEqual({ padding: 24, paddingHorizontal: 8 });
    expect(props(Box().background('red').padding(8).render()).style)
      .toEqual(props(Box().padding(8).background('red').render()).style);
  });

  it('preserves native event props and explicit reconciliation keys', () => {
    const onLayout = () => {};
    const element = Box().props({ onLayout, accessibilityLabel: 'Panel' }).key('panel').render();
    expect(props(element).onLayout).toBe(onLayout);
    expect(props(element).accessibilityLabel).toBe('Panel');
    expect(element.key).toBe('panel');
  });

  it('applies button typography to its label and layout to its Pressable', () => {
    const element = Button('Save', () => {}).padding(16).background('navy').color('white').fontSize(18).render();
    expect(props(element).style).toMatchObject({ padding: 16, backgroundColor: 'navy', minHeight: 44 });
    expect(props(element).style).not.toHaveProperty('paddingVertical');
    expect(props(props(element).children as ReactElement).style).toMatchObject({ color: 'white', fontSize: 18 });
    expect(props(element).accessibilityRole).toBe('button');
  });

  it('merges disabled state with other accessibility metadata', () => {
    const base = Button('Save', () => {}).props({ accessibilityState: { busy: true } });
    expect(props(base.disabled().render()).accessibilityState).toEqual({ busy: true, disabled: true });
    expect(props(base.disabled().disabled(false).render()).accessibilityState)
      .toEqual({ busy: true, disabled: false });
    expect(props(base.render()).disabled).toBeUndefined();
  });
});
