import { createElement } from 'react';
import type { ComponentPropsWithRef, ReactElement } from 'react';
import { Pressable as NativePressable } from 'react-native';
import type { PressableStateCallbackType, ViewStyle } from 'react-native';
import { StyledBuilder } from './builder';
import type { BuilderState } from './builder';
import { snapshotChildren, toReact } from './runtime';
import type { Child } from './runtime';

export type PressableProps = Omit<ComponentPropsWithRef<typeof NativePressable>, 'children' | 'style' | 'key'>;
export type StateStyle = (state: PressableStateCallbackType) => ViewStyle;

export class PressableBuilder extends StyledBuilder<ViewStyle, PressableProps, PressableBuilder> {
  private readonly children: readonly Child[];
  constructor(children: readonly Child[], state: BuilderState<ViewStyle, PressableProps>, private readonly dynamicStyle?: StateStyle) {
    super(state);
    this.children = snapshotChildren(children);
    Object.freeze(this);
  }
  protected derive(state: BuilderState<ViewStyle, PressableProps>): PressableBuilder {
    return new PressableBuilder(this.children, state, this.dynamicStyle);
  }
  stateStyle(style: StateStyle): PressableBuilder { return new PressableBuilder(this.children, this.state, style); }
  disabled(value = true): PressableBuilder { return this.props({ disabled: value }); }
  render(): ReactElement {
    const { disabled, accessibilityState, ...props } = this.state.nativeProps;
    const base = { ...this.state.style };
    return createElement(NativePressable, {
      accessibilityRole: 'button', ...props, disabled,
      accessibilityState: disabled == null ? accessibilityState : { ...accessibilityState, disabled },
      key: this.state.key,
      style: this.dynamicStyle ? state => ({ ...base, ...this.dynamicStyle!(state) }) : base,
    }, ...this.children.map(toReact));
  }
}

export function Pressable(children: readonly Child[], onPress: NonNullable<PressableProps['onPress']>): PressableBuilder {
  return new PressableBuilder(children, { style: { minHeight: 44, justifyContent: 'center' }, nativeProps: { onPress }, key: undefined });
}
