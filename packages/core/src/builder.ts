import type { Key, ReactElement } from 'react';
import type { ColorValue, ViewStyle } from 'react-native';
import { builderTag } from './runtime';
import type { Renderable } from './runtime';
import { copyStyle } from './style';

export interface BuilderState<S, P> {
  readonly style: Readonly<S>;
  readonly nativeProps: Readonly<P>;
  readonly key: Key | undefined;
}

/** Shared modifiers return a new concrete builder on every call. */
export abstract class StyledBuilder<S extends ViewStyle, P extends object, Self> implements Renderable {
  readonly [builderTag] = true as const;
  protected readonly state: BuilderState<S, P>;

  protected constructor(state: BuilderState<S, P>) {
    this.state = Object.freeze({
      style: copyStyle(state.style),
      nativeProps: Object.freeze({ ...state.nativeProps }),
      key: state.key,
    });
  }

  protected abstract derive(state: BuilderState<S, P>): Self;
  abstract render(): ReactElement;

  protected patchStyle(style: ViewStyle): Self {
    return this.derive({ ...this.state, style: { ...this.state.style, ...style } });
  }

  /** Plain typed native style patch. No StyleSheet IDs, arrays, or callbacks. */
  style(style: S): Self { return this.patchStyle(style); }

  /** Native event, accessibility and ref props; style/children use the DSL. */
  props(props: P): Self {
    return this.derive({ ...this.state, nativeProps: { ...this.state.nativeProps, ...props } });
  }

  key(key: Key): Self { return this.derive({ ...this.state, key }); }
  padding(value: ViewStyle['padding']): Self { return this.patchStyle({ padding: value }); }
  paddingHorizontal(value: ViewStyle['paddingHorizontal']): Self {
    return this.patchStyle({ paddingHorizontal: value });
  }
  paddingVertical(value: ViewStyle['paddingVertical']): Self {
    return this.patchStyle({ paddingVertical: value });
  }
  margin(value: ViewStyle['margin']): Self { return this.patchStyle({ margin: value }); }
  marginHorizontal(value: ViewStyle['marginHorizontal']): Self {
    return this.patchStyle({ marginHorizontal: value });
  }
  marginVertical(value: ViewStyle['marginVertical']): Self {
    return this.patchStyle({ marginVertical: value });
  }
  background(value: ColorValue): Self { return this.patchStyle({ backgroundColor: value }); }
  cornerRadius(value: ViewStyle['borderRadius']): Self {
    return this.patchStyle({ borderRadius: value });
  }
  width(value: ViewStyle['width']): Self { return this.patchStyle({ width: value }); }
  height(value: ViewStyle['height']): Self { return this.patchStyle({ height: value }); }
  flex(value = 1): Self { return this.patchStyle({ flex: value }); }
  fillMaxWidth(): Self { return this.width('100%'); }
  fillMaxSize(): Self { return this.patchStyle({ flex: 1, width: '100%' }); }
  opacity(value: number): Self { return this.patchStyle({ opacity: value }); }
}
