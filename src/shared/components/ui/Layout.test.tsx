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

/** The host views around `node`, which is where a screen reader would stop first. */
const around = (node: Node): Node[] =>
  node.parent
    ? [
        ...(typeof node.parent.type === 'string' ? [node.parent] : []),
        ...around(node.parent),
      ]
    : [];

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

  it('keeps touches on the whole row, with no unnamed stop around its buttons', () => {
    const open = jest.fn();
    const ui = render(
      <Row
        title='Water'
        onPress={open}
        rightControl
        right={<Text>Add</Text>}
      />,
    );
    const words = ui.getByRole('button', { name: 'Water' });
    // Touches fall through to the row, so it still ripples edge to edge.
    expect(words.props.pointerEvents).toBe('none');
    // TalkBack stops on anything focusable, named or not.
    expect(around(words).filter((v) => v.props.focusable)).toEqual([]);
    fireEvent(words, 'accessibilityTap');
    expect(open).toHaveBeenCalledTimes(1);
  });
});
