import { Modal as NativeModal } from 'react-native';
import type { ComponentPropsWithRef } from 'react';
import { NativeBuilder } from './native';
import type { Child } from './runtime';

export type ModalProps = Omit<ComponentPropsWithRef<typeof NativeModal>, 'children' | 'key'>;

/** Always supply Android/back dismissal; React Native owns presentation and lifecycle. */
export function Modal(visible: boolean, onRequestClose: () => void, children: readonly Child[]): NativeBuilder<ModalProps> {
  return new NativeBuilder(NativeModal, { visible, onRequestClose }, children);
}
