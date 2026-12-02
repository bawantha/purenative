import { createElement } from 'react';
import type { ReactElement } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { Text } from '@bawantharajapaksha/purenative';
import { AppErrorBoundary } from './ErrorBoundary';

it('offers recovery after a render failure and remounts the recovered screen', () => {
  let broken = true;
  function Screen(): ReactElement {
    if (broken) throw new Error('Render failure');
    return Text('Recovered screen').render();
  }
  const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
  try {
    render(createElement(AppErrorBoundary, null, createElement(Screen)));
    expect(screen.getByRole('heading', { name: 'The screen could not be opened.' })).toBeTruthy();
    broken = false;
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.getByText('Recovered screen')).toBeTruthy();
  } finally { errors.mockRestore(); }
});
