import React from 'react';
import { Text } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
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
    ui.getByText('How did you sleep?');
    ui.getByText('Today');
    ui.getByText('Body');
    const saves = ui.getAllByText('Save');
    expect(saves).toHaveLength(2);
    saves.forEach((s) => fireEvent.press(s));
    expect(save).toHaveBeenCalledTimes(2);
    fireEvent.press(ui.getByText('Cancel'));
    expect(cancel).toHaveBeenCalled();
  });

  it('disables both Saves together', () => {
    const save = jest.fn();
    const { ui } = page({ save: { onPress: save, disabled: true } });
    ui.getAllByText('Save').forEach((s) => fireEvent.press(s));
    expect(save).not.toHaveBeenCalled();
  });
});
