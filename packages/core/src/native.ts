import { createElement } from 'react';
import type { ComponentPropsWithRef, ElementType, Key, ReactElement } from 'react';
import { builderTag, snapshotChildren, toReact } from './runtime';
import type { Child, Renderable } from './runtime';

/** Immutable, fully typed escape hatch for React/native components, including refs and animated styles. */
export class NativeBuilder<P extends object> implements Renderable {
  readonly [builderTag] = true as const;
  private readonly nativeProps: Readonly<P>;
  private readonly children: readonly Child[] | undefined;

  constructor(
    private readonly component: ElementType,
    props: P,
    children?: readonly Child[],
    private readonly reactKey?: Key,
  ) {
    this.nativeProps = Object.freeze({ ...props });
    this.children = children === undefined ? undefined : snapshotChildren(children);
    Object.freeze(this);
  }

  props(props: Partial<P>): NativeBuilder<P> {
    return new NativeBuilder(this.component, { ...this.nativeProps, ...props }, this.children, this.reactKey);
  }
  key(key: Key): NativeBuilder<P> {
    return new NativeBuilder(this.component, this.nativeProps, this.children, key);
  }
  render(): ReactElement {
    const props = this.reactKey === undefined ? this.nativeProps : { ...this.nativeProps, key: this.reactKey };
    return this.children === undefined
      ? createElement(this.component, props)
      : createElement(this.component, props, ...this.children.map(toReact));
  }
}

/** Component types belong outside render functions; React always invokes them. */
export function Native<C extends ElementType>(
  component: C,
  props: ComponentPropsWithRef<NoInfer<C>>,
  children?: readonly Child[],
): NativeBuilder<ComponentPropsWithRef<C>> {
  return new NativeBuilder(component, props, children);
}
