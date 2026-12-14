import React, { useEffect } from 'react';
import { Text } from 'react-native';
import { FullWindowOverlay } from 'react-native-screens';
import { render, screen } from '@testing-library/react-native';

import { ToastProvider, useToast } from './ToastContext';

function ShowOnMount({ message }: { message: string }) {
  const toast = useToast();
  useEffect(() => toast.show(message), [toast, message]);
  return null;
}

describe('ToastProvider', () => {
  it('shows the toast in its own window, so a sheet cannot cover it', () => {
    render(
      <ToastProvider>
        <ShowOnMount message='Synced' />
      </ToastProvider>,
    );
    const overlay = screen.UNSAFE_getByType(FullWindowOverlay);
    const texts = overlay
      .findAllByType(Text)
      .map((n: { props: { children?: unknown } }) => n.props.children);
    expect(texts).toContain('Synced');
  });

  it('draws no overlay while there is no toast', () => {
    render(
      <ToastProvider>
        <></>
      </ToastProvider>,
    );
    expect(screen.UNSAFE_queryByType(FullWindowOverlay)).toBeNull();
  });
});
