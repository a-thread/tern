import { act, renderHook } from '@testing-library/react-native';

import { canPasteInto, isDraftDirty, LineProblem } from '../models/mealDraft';
import {
  SavedMealLimits,
  type SavedMeal,
  type SavedMealItem,
} from '../models/savedMeals';
import { useMealDraft } from './useMealDraft';

const egg: SavedMealItem = {
  name: 'Egg',
  servings: 1,
  servingLabel: '2 large egg (100 g)',
  calories: 143,
  protein: 13,
  carbs: 1,
  fat: 10,
  tier: 1,
  tierOverridden: false,
};
const garlic = { text: '2 cloves garlic', reason: LineProblem.NoType };
const flour = { text: '2 cups flour', reason: LineProblem.NoMatch };

it('finishes pasted lines and saves the meal without the pasted text', async () => {
  const saved: SavedMeal[] = [];
  const { result } = await renderHook(() =>
    useMealDraft({ current: [] }, (meal) => saved.push(meal)),
  );
  await act(() =>
    result.current.startPastedDraft({
      name: 'Soup',
      servings: null,
      items: [{ ...egg, pastedLine: '2 eggs' }],
      unread: [garlic, flour],
    }),
  );
  expect(result.current.draft?.servingsUnread).toBe(true);

  await act(() => {
    result.current.fixLine(result.current.draft!.unread![0]);
    result.current.addDraftItem({ ...egg, name: 'Garlic' });
  });
  expect(result.current.draft?.unread).toEqual([flour]);
  expect(result.current.draft?.items[1].pastedLine).toBe('2 cloves garlic');

  await act(() => result.current.leaveOutLine(0));
  await act(() => {
    result.current.commitDraft();
  });
  expect(saved[0].items.map((i) => i.name)).toEqual(['Egg', 'Garlic']);
  expect(saved[0].items.some((i) => 'pastedLine' in i)).toBe(false);
});

it('keeps lines that do not fit in a full meal', async () => {
  const { result } = await renderHook(() =>
    useMealDraft({ current: [] }, () => {}),
  );
  const items = Array.from({ length: SavedMealLimits.MAX_ITEMS + 1 }, () => ({
    ...egg,
    pastedLine: '2 eggs',
  }));
  await act(() =>
    result.current.startPastedDraft({
      name: '',
      servings: 1,
      items,
      unread: [],
    }),
  );
  await act(() => {
    result.current.fixLine(result.current.draft!.unread![0]);
    result.current.addDraftItem(egg);
  });
  expect(result.current.draft?.items).toHaveLength(SavedMealLimits.MAX_ITEMS);
  expect(result.current.draft?.unread).toEqual([
    {
      text: '2 eggs',
      reason: LineProblem.NoRoom,
      result: expect.objectContaining({ name: 'Egg' }),
    },
  ]);
});

it('counts lines to check as something to lose', async () => {
  const { result } = await renderHook(() =>
    useMealDraft({ current: [] }, () => {}),
  );
  await act(() =>
    result.current.startPastedDraft({
      name: '',
      servings: null,
      items: [],
      unread: [flour],
    }),
  );
  expect(isDraftDirty(result.current.draft!)).toBe(true);
});

const paste = (name: string, servings: number | null) => ({
  name,
  servings,
  items: [],
  unread: [flour],
});

it('keeps a name and servings set by hand when a recipe is pasted in', async () => {
  const { result } = await renderHook(() =>
    useMealDraft({ current: [] }, () => {}),
  );
  await act(() => result.current.startDraft());
  await act(() => {
    result.current.setDraftName('Sunday soup');
    result.current.setDraftServings(6);
  });
  await act(() => result.current.startPastedDraft(paste('Soup', 2)));
  expect(result.current.draft).toMatchObject({
    name: 'Sunday soup',
    servings: 6,
    servingsUnread: false,
  });
});

it('replaces what an earlier paste filled in', async () => {
  const { result } = await renderHook(() =>
    useMealDraft({ current: [] }, () => {}),
  );
  await act(() => result.current.startDraft());
  await act(() => result.current.startPastedDraft(paste('Soup', 2)));
  await act(() => result.current.leaveOutLine(0));
  await act(() => result.current.startPastedDraft(paste('Stew', null)));
  expect(result.current.draft).toMatchObject({
    name: 'Stew',
    servings: 1,
    servingsUnread: true,
  });
});

it('offers pasting only into an empty new meal', async () => {
  const { result } = await renderHook(() =>
    useMealDraft({ current: [] }, () => {}),
  );
  await act(() => result.current.startDraft());
  expect(canPasteInto(result.current.draft!)).toBe(true);
  await act(() => result.current.startPastedDraft(paste('', 2)));
  expect(canPasteInto(result.current.draft!)).toBe(false);
  await act(() => result.current.leaveOutLine(0));
  expect(canPasteInto(result.current.draft!)).toBe(true);
  await act(() => result.current.addDraftItem(egg));
  expect(canPasteInto(result.current.draft!)).toBe(false);
});

it('does not count a servings step that changed nothing', async () => {
  const { result } = await renderHook(() =>
    useMealDraft({ current: [] }, () => {}),
  );
  await act(() => result.current.startDraft());
  await act(() => result.current.setDraftServings(0));
  await act(() => result.current.startPastedDraft(paste('Soup', 8)));
  expect(result.current.draft?.servings).toBe(8);
});
