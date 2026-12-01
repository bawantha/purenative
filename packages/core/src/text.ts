import { createElement } from 'react';
import type { ComponentPropsWithRef, ReactElement } from 'react';
import { Text as NativeText } from 'react-native';
import type { ColorValue, TextStyle } from 'react-native';
import { StyledBuilder } from './builder';
import type { BuilderState } from './builder';

export type TextProps = Omit<ComponentPropsWithRef<typeof NativeText>, 'children' | 'style' | 'key'>;

export class TextBuilder extends StyledBuilder<TextStyle, TextProps, TextBuilder> {
  constructor(private readonly content: string | number, state: BuilderState<TextStyle, TextProps>) {
    super(state);
    Object.freeze(this);
  }

  protected derive(state: BuilderState<TextStyle, TextProps>): TextBuilder {
    return new TextBuilder(this.content, state);
  }

  fontSize(value: number): TextBuilder { return this.style({ fontSize: value }); }
  fontWeight(value: TextStyle['fontWeight']): TextBuilder { return this.style({ fontWeight: value }); }
  bold(): TextBuilder { return this.fontWeight('700'); }
  color(value: ColorValue): TextBuilder { return this.style({ color: value }); }
  textAlign(value: TextStyle['textAlign']): TextBuilder { return this.style({ textAlign: value }); }

  render(): ReactElement {
    return createElement(NativeText, {
      ...this.state.nativeProps,
      key: this.state.key,
      style: { ...this.state.style },
    }, this.content);
  }
}

export function Text(content: string | number): TextBuilder {
  return new TextBuilder(content, { style: {}, nativeProps: {}, key: undefined });
}
