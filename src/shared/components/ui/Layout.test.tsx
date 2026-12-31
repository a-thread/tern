import React from 'react';
import { Pressable, Text } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';

import { Row } from './Layout';

type Node = ReturnType<typeof render>['root'];

/** A screen reader takes an accessible view as one thing, hiding the buttons inside it. */
const hidden = (node: Node): boolean =>
  !!node.parent &&
  ((typeof node.parent.type === 'string' &&
    node.parent.props.accessible === true) ||
    hidden(node.parent));

describe('Row', () => {
  it('leaves its own button reachable, and still opens from its words', () => {
    const open = jest.fn();
    const add = jest.fn();
    const ui = render(
      <Row
        title='Water'
        onPress={open}
        rightControl
        right={
          <Pressable accessibilityRole='button' onPress={add}>
            <Text>Add</Text>
          </Pressable>
        }
      />,
    );
    expect(hidden(ui.getByRole('button', { name: 'Add' }))).toBe(false);
    fireEvent.press(ui.getByRole('button', { name: 'Water' }));
    fireEvent.press(ui.getByRole('button', { name: 'Add' }));
    expect(open).toHaveBeenCalledTimes(1);
    expect(add).toHaveBeenCalledTimes(1);
  });
});
