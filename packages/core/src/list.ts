import { createElement } from 'react';
import type { ComponentPropsWithRef, ReactElement } from 'react';
import { FlatList } from 'react-native';
import type { ListRenderItemInfo, ViewStyle } from 'react-native';
import { StyledBuilder } from './builder';
import type { BuilderState } from './builder';
import { toReact } from './runtime';
import type { Renderable } from './runtime';
import { copyStyle } from './style';

export type ListContent = Renderable | ReactElement | null;
export type ListProps<T> = Omit<ComponentPropsWithRef<typeof FlatList<T>>,
  'children' | 'style' | 'key' | 'data' | 'renderItem' | 'keyExtractor' | 'contentContainerStyle' |
  'ListEmptyComponent' | 'ListHeaderComponent' | 'ListFooterComponent'>;
type ItemRenderer<T> = (info: ListRenderItemInfo<T>) => ListContent;
type ListOptions = {
  readonly content: Readonly<ViewStyle>;
  readonly empty?: ListContent;
  readonly header?: ListContent;
  readonly footer?: ListContent;
};

export class ListBuilder<T> extends StyledBuilder<ViewStyle, ListProps<T>, ListBuilder<T>> {
  private readonly options: Readonly<ListOptions>;
  constructor(
    private readonly data: readonly T[],
    private readonly renderItem: ItemRenderer<T>,
    private readonly keyExtractor: (item: T, index: number) => string,
    state: BuilderState<ViewStyle, ListProps<T>>,
    options: ListOptions = { content: {} },
  ) {
    super(state);
    this.options = Object.freeze({ ...options, content: copyStyle(options.content) });
    Object.freeze(this);
  }
  protected derive(state: BuilderState<ViewStyle, ListProps<T>>): ListBuilder<T> {
    return new ListBuilder(this.data, this.renderItem, this.keyExtractor, state, this.options);
  }
  private withOptions(options: ListOptions): ListBuilder<T> {
    return new ListBuilder(this.data, this.renderItem, this.keyExtractor, this.state, options);
  }
  contentStyle(style: ViewStyle): ListBuilder<T> {
    return this.withOptions({ ...this.options, content: { ...this.options.content, ...style } });
  }
  empty(content: ListContent): ListBuilder<T> { return this.withOptions({ ...this.options, empty: content }); }
  header(content: ListContent): ListBuilder<T> { return this.withOptions({ ...this.options, header: content }); }
  footer(content: ListContent): ListBuilder<T> { return this.withOptions({ ...this.options, footer: content }); }
  render(): ReactElement {
    return createElement(FlatList<T>, {
      ...this.state.nativeProps,
      key: this.state.key,
      data: this.data,
      renderItem: info => toReact(this.renderItem(info)) as ReactElement | null,
      keyExtractor: this.keyExtractor,
      style: { ...this.state.style },
      contentContainerStyle: { ...this.options.content },
      ...(this.options.empty == null ? {} : { ListEmptyComponent: toReact(this.options.empty) as ReactElement }),
      ...(this.options.header == null ? {} : { ListHeaderComponent: toReact(this.options.header) as ReactElement }),
      ...(this.options.footer == null ? {} : { ListFooterComponent: toReact(this.options.footer) as ReactElement }),
    });
  }
}

/** Virtualized native list. Stable item keys are deliberately required. */
export function List<T>(
  data: readonly T[],
  renderItem: ItemRenderer<T>,
  keyExtractor: (item: T, index: number) => string,
): ListBuilder<T> {
  return new ListBuilder(Object.freeze([...data]), renderItem, keyExtractor, { style: {}, nativeProps: {}, key: undefined });
}
