import { createElement } from 'react';
import type { ComponentPropsWithRef, ReactElement } from 'react';
import { View } from 'react-native';
import type { ViewStyle } from 'react-native';
import { StyledBuilder } from './builder';
import type { BuilderState } from './builder';
import { snapshotChildren, toReact } from './runtime';
import type { Child } from './runtime';

export type LayoutProps = Omit<ComponentPropsWithRef<typeof View>, 'children' | 'style' | 'key'>;

export class LayoutBuilder extends StyledBuilder<ViewStyle, LayoutProps, LayoutBuilder> {
  private readonly children: readonly Child[];

  constructor(children: readonly Child[], state: BuilderState<ViewStyle, LayoutProps>) {
    super(state);
    this.children = snapshotChildren(children);
    Object.freeze(this);
  }

  protected derive(state: BuilderState<ViewStyle, LayoutProps>): LayoutBuilder {
    return new LayoutBuilder(this.children, state);
  }

  spacing(value: ViewStyle['gap']): LayoutBuilder { return this.patchStyle({ gap: value }); }
  alignItems(value: ViewStyle['alignItems']): LayoutBuilder { return this.patchStyle({ alignItems: value }); }
  justifyContent(value: ViewStyle['justifyContent']): LayoutBuilder {
    return this.patchStyle({ justifyContent: value });
  }
  center(): LayoutBuilder {
    return this.patchStyle({ alignItems: 'center', justifyContent: 'center' });
  }

  render(): ReactElement {
    // A fixed child sequence stays ergonomic. Dynamic sequences need explicit
    // keys, including when passed as the outer array; see docs/semantics.md.
    return createElement(View, {
      ...this.state.nativeProps,
      key: this.state.key,
      style: copyNativeStyle(this.state.style),
    }, ...this.children.map(toReact));
  }
}

// Give React its own mutable outer style object without exposing builder state.
function copyNativeStyle(style: Readonly<ViewStyle>): ViewStyle { return { ...style }; }

export function Column(children: readonly Child[] = []): LayoutBuilder {
  return new LayoutBuilder(children, { style: { flexDirection: 'column' }, nativeProps: {}, key: undefined });
}

export function Row(children: readonly Child[] = []): LayoutBuilder {
  return new LayoutBuilder(children, { style: { flexDirection: 'row' }, nativeProps: {}, key: undefined });
}

/** A normal View. Overlays require explicit absolute-position styles on children. */
export function Box(children: readonly Child[] = []): LayoutBuilder {
  return new LayoutBuilder(children, { style: {}, nativeProps: {}, key: undefined });
}
