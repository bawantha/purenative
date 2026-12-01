import { createElement } from 'react';
import type { ComponentPropsWithRef, ReactElement } from 'react';
import { ScrollView } from 'react-native';
import type { ViewStyle } from 'react-native';
import { StyledBuilder } from './builder';
import type { BuilderState } from './builder';
import { snapshotChildren, toReact } from './runtime';
import type { Child } from './runtime';
import { copyStyle } from './style';

export type ScrollProps = Omit<ComponentPropsWithRef<typeof ScrollView>, 'children' | 'style' | 'contentContainerStyle' | 'key'>;

export class ScrollBuilder extends StyledBuilder<ViewStyle, ScrollProps, ScrollBuilder> {
  private readonly children: readonly Child[];
  private readonly content: Readonly<ViewStyle>;
  constructor(children: readonly Child[], state: BuilderState<ViewStyle, ScrollProps>, content: ViewStyle = {}) {
    super(state);
    this.children = snapshotChildren(children);
    this.content = copyStyle(content);
    Object.freeze(this);
  }
  protected derive(state: BuilderState<ViewStyle, ScrollProps>): ScrollBuilder {
    return new ScrollBuilder(this.children, state, this.content);
  }
  contentStyle(style: ViewStyle): ScrollBuilder {
    return new ScrollBuilder(this.children, this.state, { ...this.content, ...style });
  }
  horizontal(value = true): ScrollBuilder { return this.props({ horizontal: value }); }
  render(): ReactElement {
    return createElement(ScrollView, {
      ...this.state.nativeProps, key: this.state.key,
      style: { ...this.state.style }, contentContainerStyle: { ...this.content },
    }, ...this.children.map(toReact));
  }
}

export function Scroll(children: readonly Child[] = []): ScrollBuilder {
  return new ScrollBuilder(children, { style: {}, nativeProps: {}, key: undefined });
}
