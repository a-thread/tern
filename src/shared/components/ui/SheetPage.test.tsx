import React from 'react';
import { Keyboard, Text } from 'react-native';
import { act, fireEvent, render } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { SheetPage } from './SheetPage';

const metrics = {
  frame: { x: 0, y: 0, width: 360, height: 800 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

const page = (props: Partial<React.ComponentProps<typeof SheetPage>> = {}) => {
  const save = jest.fn();
  const cancel = jest.fn();
  const ui = render(
    <SafeAreaProvider initialMetrics={metrics}>
      <SheetPage
        title='Sleep'
        onCancel={cancel}
        save={{ onPress: save }}
        heading='How did you sleep?'
        subheading='Today'
        {...props}
      >
        <Text>Body</Text>
      </SheetPage>
    </SafeAreaProvider>,
  );
  return { ui, save, cancel };
};

describe('SheetPage', () => {
  it('shows the title, heading and body, with Save at the top and as a big button', () => {
    const { ui, save, cancel } = page();
    ui.getByRole('header', { name: 'How did you sleep?' });
    ui.getByText('Today');
    ui.getByText('Body');
    const saves = ui.getAllByText('Save', { includeHiddenElements: true });
    expect(saves).toHaveLength(2);
    expect(ui.getAllByText('Save')).toHaveLength(1);
    saves.forEach((s) => fireEvent.press(s));
    expect(save).toHaveBeenCalledTimes(2);
    fireEvent.press(ui.getByText('Cancel'));
    expect(cancel).toHaveBeenCalled();
  });

  it('disables both Saves together', () => {
    const save = jest.fn();
    const { ui } = page({ save: { onPress: save, disabled: true } });
    ui.getAllByText('Save', { includeHiddenElements: true }).forEach((s) =>
      fireEvent.press(s),
    );
    expect(save).not.toHaveBeenCalled();
  });

  it('hides the big Save while the keyboard is up', () => {
    const listeners: Record<string, () => void> = {};
    jest.spyOn(Keyboard, 'addListener').mockImplementation((event, fn) => {
      listeners[event] = fn as () => void;
      return { remove: () => {} } as ReturnType<typeof Keyboard.addListener>;
    });
    const { ui } = page();
    act(() => listeners.keyboardDidShow());
    expect(
      ui.getAllByText('Save', { includeHiddenElements: true }),
    ).toHaveLength(1);
    expect(ui.getAllByText('Save')).toHaveLength(1);
    act(() => listeners.keyboardDidHide());
    expect(
      ui.getAllByText('Save', { includeHiddenElements: true }),
    ).toHaveLength(2);
    jest.restoreAllMocks();
  });

  it('can drop the nav Save or the big Save for a sheet with one action', () => {
    const { ui: noTop } = page({ topSave: false });
    expect(
      noTop.getAllByText('Save', { includeHiddenElements: true }),
    ).toHaveLength(1);

    const { ui: noBig } = page({ bigSave: false });
    expect(
      noBig.getAllByText('Save', { includeHiddenElements: true }),
    ).toHaveLength(1);
  });
});
