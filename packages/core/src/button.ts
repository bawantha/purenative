import { createElement } from 'react';
import type { ComponentPropsWithRef, ReactElement } from 'react';
import { Pressable, Text as NativeText } from 'react-native';
import type { ColorValue, PressableProps, TextStyle, ViewStyle } from 'react-native';
import { StyledBuilder } from './builder';
import type { BuilderState } from './builder';
import { copyStyle } from './style';
import type { StateStyle } from './pressable';

export type ButtonProps = Omit<ComponentPropsWithRef<typeof Pressable>, 'children' | 'style' | 'key'>;
export type PressHandler = NonNullable<PressableProps['onPress']>;

export class ButtonBuilder extends StyledBuilder<ViewStyle, ButtonProps, ButtonBuilder> {
  private readonly labelStyle: Readonly<TextStyle>;

  constructor(
    private readonly label: string,
    state: BuilderState<ViewStyle, ButtonProps>,
    labelStyle: TextStyle,
    private readonly dynamicStyle?: StateStyle,
  ) {
    super(state);
    this.labelStyle = copyStyle(labelStyle);
    Object.freeze(this);
  }

  protected derive(state: BuilderState<ViewStyle, ButtonProps>): ButtonBuilder {
    return new ButtonBuilder(this.label, state, this.labelStyle, this.dynamicStyle);
  }

  textStyle(style: TextStyle): ButtonBuilder {
    return new ButtonBuilder(this.label, this.state, { ...this.labelStyle, ...style }, this.dynamicStyle);
  }
  stateStyle(style: StateStyle): ButtonBuilder {
    return new ButtonBuilder(this.label, this.state, this.labelStyle, style);
  }
  fontSize(value: number): ButtonBuilder { return this.textStyle({ fontSize: value }); }
  fontWeight(value: TextStyle['fontWeight']): ButtonBuilder { return this.textStyle({ fontWeight: value }); }
  bold(): ButtonBuilder { return this.fontWeight('700'); }
  color(value: ColorValue): ButtonBuilder { return this.textStyle({ color: value }); }
  onPress(handler: PressHandler): ButtonBuilder { return this.props({ onPress: handler }); }
  disabled(value = true): ButtonBuilder { return this.props({ disabled: value }); }

  render(): ReactElement {
    const { disabled, accessibilityState, ...nativeProps } = this.state.nativeProps;
    const base = { ...this.state.style };
    return createElement(Pressable, {
      accessibilityRole: 'button',
      ...nativeProps,
      disabled,
      accessibilityState: disabled == null ? accessibilityState : { ...accessibilityState, disabled },
      key: this.state.key,
      style: this.dynamicStyle ? state => ({ ...base, ...this.dynamicStyle!(state) }) : base,
    }, createElement(NativeText, { style: { ...this.labelStyle } }, this.label));
  }
}

export function Button(label: string, onPress: PressHandler): ButtonBuilder {
  return new ButtonBuilder(label, {
    style: { minHeight: 44, alignItems: 'center', justifyContent: 'center', padding: 12 },
    nativeProps: { onPress },
    key: undefined,
  }, { fontSize: 16 });
}
