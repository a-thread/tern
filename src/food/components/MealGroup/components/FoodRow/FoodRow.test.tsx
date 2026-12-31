import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';

import type { FoodEntry } from '@/domain/food/models/foodEntry';
import { FoodRow } from './FoodRow';

type Node = ReturnType<typeof render>['root'];

/** A screen reader takes an accessible view as one thing, hiding the buttons inside it. */
const hidden = (node: Node): boolean =>
  !!node.parent &&
  ((typeof node.parent.type === 'string' &&
    node.parent.props.accessible === true) ||
    hidden(node.parent));

/** TalkBack stops on anything focusable, named or not. */
const inFocusable = (node: Node): boolean =>
  !!node.parent &&
  ((typeof node.parent.type === 'string' && !!node.parent.props.focusable) ||
    inFocusable(node.parent));

const oats = {
  name: 'Oats',
  tier: 1,
  servings: 1,
  servingLabel: '1 cup',
  calories: 300,
  planned: true,
} as FoodEntry;

describe('FoodRow', () => {
  it('leaves "Ate this" reachable beside the food itself', () => {
    const open = jest.fn();
    const ate = jest.fn();
    const ui = render(
      <FoodRow
        item={oats}
        showTiers={false}
        showTierNumber={false}
        showCalories
        onPress={open}
        onAte={ate}
      />,
    );
    const button = ui.getByRole('button', { name: /Oats as eaten/ });
    expect(hidden(button)).toBe(false);
    expect(inFocusable(button)).toBe(false);
    fireEvent.press(button);
    fireEvent.press(ui.getByText('Oats'));
    expect(ate).toHaveBeenCalledTimes(1);
    expect(open).toHaveBeenCalledTimes(1);
    const words = ui.getByRole('button', { name: /^Oats(?!.*eaten)/ });
    expect(words.props.pointerEvents).toBe('none');
    fireEvent(words, 'accessibilityTap');
    expect(open).toHaveBeenCalledTimes(2);
  });
});
