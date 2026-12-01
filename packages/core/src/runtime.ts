import type { ReactElement, ReactNode } from 'react';

/** A builder is a description, not a React component or a React element. */
export const builderTag: unique symbol = Symbol.for('purenative.element-builder');

export interface Renderable {
  readonly [builderTag]: true;
  render(): ReactElement;
}

/** Containers intentionally exclude raw strings/numbers: native Views require Text. */
export type Child = Renderable | ReactElement | boolean | null | undefined | readonly Child[];
export type PureNode = ReactNode | Renderable | readonly PureNode[];

export function isBuilder(value: unknown): value is Renderable {
  return typeof value === 'object' && value !== null && builderTag in value &&
    value[builderTag] === true && 'render' in value && typeof value.render === 'function';
}

/** Convert descriptions recursively. Existing React elements retain their identity. */
export function toReact(node: PureNode): ReactNode {
  if (isBuilder(node)) return node.render();
  if (Array.isArray(node)) return (node as readonly PureNode[]).map(toReact);
  return node as ReactNode;
}

/** Snapshot arrays only; never freeze or clone a caller's React elements. */
const childSnapshots = new WeakSet<readonly Child[]>();

export function snapshotChildren(children: readonly Child[]): readonly Child[] {
  if (childSnapshots.has(children)) return children;
  const result = Object.freeze(children.map(child =>
    Array.isArray(child) ? snapshotChildren(child as readonly Child[]) : child));
  childSnapshots.add(result);
  return result;
}
