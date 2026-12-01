import { createElement } from 'react';
import type { ComponentPropsWithRef, ElementType, ReactElement } from 'react';
import {
  ActivityIndicator, Image as NativeImage, Switch as NativeSwitch, TextInput,
} from 'react-native';
import type { ColorValue, ImageSourcePropType, ImageStyle, TextStyle, ViewStyle } from 'react-native';
import { StyledBuilder } from './builder';
import type { BuilderState } from './builder';

export type TextFieldProps = Omit<ComponentPropsWithRef<typeof TextInput>, 'children' | 'style' | 'key'>;
export type ImageProps = Omit<ComponentPropsWithRef<typeof NativeImage>, 'children' | 'style' | 'key'>;
export type SwitchProps = Omit<ComponentPropsWithRef<typeof NativeSwitch>, 'children' | 'style' | 'key'>;
export type LoadingProps = Omit<ComponentPropsWithRef<typeof ActivityIndicator>, 'children' | 'style' | 'key'>;

/** Shared immutable leaf description; native properties remain component-specific. */
export class ControlBuilder<S extends ViewStyle, P extends object> extends StyledBuilder<S, P, ControlBuilder<S, P>> {
  constructor(private readonly component: ElementType, state: BuilderState<S, P>) {
    super(state);
    Object.freeze(this);
  }
  protected derive(state: BuilderState<S, P>): ControlBuilder<S, P> {
    return new ControlBuilder(this.component, state);
  }
  render(): ReactElement {
    return createElement(this.component, { ...this.state.nativeProps, key: this.state.key, style: { ...this.state.style } });
  }
}

export class TextFieldBuilder extends StyledBuilder<TextStyle, TextFieldProps, TextFieldBuilder> {
  constructor(state: BuilderState<TextStyle, TextFieldProps>) { super(state); Object.freeze(this); }
  protected derive(state: BuilderState<TextStyle, TextFieldProps>): TextFieldBuilder { return new TextFieldBuilder(state); }
  placeholder(value: string): TextFieldBuilder { return this.props({ placeholder: value }); }
  fontSize(value: number): TextFieldBuilder { return this.style({ fontSize: value }); }
  color(value: ColorValue): TextFieldBuilder { return this.style({ color: value }); }
  editable(value = true): TextFieldBuilder { return this.props({ editable: value }); }
  render(): ReactElement {
    return createElement(TextInput, { ...this.state.nativeProps, key: this.state.key, style: { ...this.state.style } });
  }
}

/** Controlled input: state remains in the caller's React component. */
export function TextField(value: string, onChangeText: NonNullable<TextFieldProps['onChangeText']>): TextFieldBuilder {
  return new TextFieldBuilder({ style: {}, nativeProps: { value, onChangeText }, key: undefined });
}

export function Image(source: ImageSourcePropType): ControlBuilder<ImageStyle, ImageProps> {
  return new ControlBuilder(NativeImage, { style: {}, nativeProps: { source }, key: undefined });
}

export function Switch(value: boolean, onValueChange: NonNullable<SwitchProps['onValueChange']>): ControlBuilder<ViewStyle, SwitchProps> {
  return new ControlBuilder(NativeSwitch, { style: {}, nativeProps: { value, onValueChange }, key: undefined });
}

export function Loading(props: LoadingProps = {}): ControlBuilder<ViewStyle, LoadingProps> {
  return new ControlBuilder(ActivityIndicator, { style: {}, nativeProps: props, key: undefined });
}
