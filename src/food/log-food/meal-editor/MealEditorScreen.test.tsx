import React from 'react';
import { Text } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  createNavigationContainerRef,
  NavigationContainer,
  StackActions,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  SavedMealsProvider,
  useSavedMeals,
} from '@/domain/saved-meals/SavedMealsContext';
import { itemAsFood, LineProblem } from '@/domain/saved-meals/models/mealDraft';
import { createMemorySavedMealsRepository } from '@/domain/saved-meals/savedMeals.repository';
import { ToastProvider } from '@shared/state/ToastContext';
import { confirm } from '@shared/utils/confirm';
import MealEditorScreen from './MealEditorScreen';

jest.mock('@shared/utils/confirm', () => ({ confirm: jest.fn() }));
jest.mock('@/domain/food/hooks/useFoodDisplay', () => ({
  useFoodDisplay: () => ({ showTiers: false, showCalories: true }),
}));

const metrics = {
  frame: { x: 0, y: 0, width: 360, height: 800 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

const Root = createNativeStackNavigator();
const Inner = createNativeStackNavigator();
const navigation = createNavigationContainerRef<any>();
const meals: { current: ReturnType<typeof useSavedMeals> | null } = {
  current: null,
};

function Grab() {
  meals.current = useSavedMeals();
  return null;
}

const Page = () => <Text>page</Text>;

// Nested like the app: the editor is inside a modal that can itself be swiped away.
const LogFood = () => (
  <Inner.Navigator>
    <Inner.Screen name='Search' component={Page} />
    <Inner.Screen
      name='MealEditor'
      component={MealEditorScreen as React.ComponentType}
    />
    <Inner.Screen name='FoodDetail' component={Page} />
  </Inner.Navigator>
);

const route = () => navigation.getCurrentRoute()?.name;
const run = (action: () => void) => act(async () => action());

async function openEditor() {
  render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ToastProvider>
        <SavedMealsProvider repo={createMemorySavedMealsRepository()}>
          <Grab />
          <NavigationContainer ref={navigation}>
            <Root.Navigator>
              <Root.Screen name='Home' component={Page} />
              <Root.Screen
                name='LogFood'
                component={LogFood}
                options={{ presentation: 'modal' }}
              />
            </Root.Navigator>
          </NavigationContainer>
        </SavedMealsProvider>
      </ToastProvider>
    </SafeAreaProvider>,
  );
  await run(() => meals.current!.startDraft());
  await run(() => navigation.navigate('LogFood'));
  await run(() => navigation.navigate('MealEditor'));
}

const makeDirty = () =>
  run(() =>
    meals.current!.addDraftItem({
      name: 'Oats',
      servings: 1,
      servingLabel: '1 cup',
      tier: 1,
      calories: 150,
      protein: 5,
      carbs: 27,
      fat: 3,
    }),
  );

const answerDiscard = () =>
  run(() => jest.mocked(confirm).mock.calls[0]![0].onConfirm());

// What Android's back button sends, and what swiping the whole sheet away sends.
const exits = {
  'system back': () => navigation.goBack(),
  'swiping the sheet away': () => {
    const root = navigation.getRootState()!;
    navigation.dispatch({
      ...StackActions.pop(),
      source: root.routes.at(-1)!.key,
      target: root.key,
    });
  },
};

beforeEach(() => jest.mocked(confirm).mockClear());

describe.each(Object.entries(exits))('%s', (_, leave) => {
  it('asks before losing unsaved changes, and stays until answered', async () => {
    await openEditor();
    await makeDirty();
    await run(leave);
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(route()).toBe('MealEditor');
    expect(meals.current!.draft?.items).toHaveLength(1);
  });

  it('leaves once discarding is confirmed, and drops the draft', async () => {
    await openEditor();
    await makeDirty();
    await run(leave);
    await answerDiscard();
    expect(route()).not.toBe('MealEditor');
    expect(meals.current!.draft).toBeNull();
    expect(confirm).toHaveBeenCalledTimes(1);
  });

  it('leaves without asking when nothing changed', async () => {
    await openEditor();
    await run(leave);
    expect(confirm).not.toHaveBeenCalled();
    expect(route()).not.toBe('MealEditor');
  });
});

// The swipe itself is native, so it has to be told to hold rather than dismiss.
it('holds the native swipe only while there are changes', async () => {
  const held = () =>
    screen.UNSAFE_root.findAll(
      (n: { props: Record<string, unknown> }) =>
        n.props.preventNativeDismiss === true,
    );
  await openEditor();
  expect(held()).toHaveLength(0);
  await makeDirty();
  expect(held().length).toBeGreaterThan(0);
});

describe('the editor’s own buttons', () => {
  it('asks once from Cancel, then leaves', async () => {
    await openEditor();
    await makeDirty();
    await run(() => fireEvent.press(screen.getByText('Cancel')));
    expect(route()).toBe('MealEditor');
    await answerDiscard();
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(route()).toBe('Search');
    expect(meals.current!.draft).toBeNull();
  });

  it('leaves after Save without asking', async () => {
    await openEditor();
    await makeDirty();
    await run(() => meals.current!.setDraftName('Breakfast'));
    await run(() => fireEvent.press(screen.getByText('Save')));
    expect(confirm).not.toHaveBeenCalled();
    expect(route()).toBe('Search');
    expect(meals.current!.meals).toHaveLength(1);
  });
});

it('reads a food’s amount along with its name', async () => {
  await openEditor();
  await makeDirty();
  expect(screen.getByLabelText(/Edit Oats.*1 cup/)).toBeTruthy();
});

describe('saving with pasted lines still to check', () => {
  const paste = (name: string) =>
    run(() =>
      meals.current!.startPastedDraft({
        name,
        servings: 2,
        items: [
          {
            name: 'Oats',
            servings: 1,
            servingLabel: '1 cup',
            tier: 1,
            calories: 150,
            protein: 5,
            carbs: 27,
            fat: 3,
          },
        ],
        unread: [{ text: 'salt', reason: LineProblem.NoAmount }],
      }),
    );
  const save = () => run(() => fireEvent.press(screen.getByText('Save')));

  it('asks first, then saves what was added', async () => {
    await openEditor();
    await paste('Porridge');
    await save();
    expect(jest.mocked(confirm).mock.calls[0]![0].title).toBe(
      'Leave 1 line out?',
    );
    expect(meals.current!.meals).toHaveLength(0);
    await answerDiscard();
    expect(meals.current!.meals.map((m) => m.name)).toEqual(['Porridge']);
    expect(route()).toBe('Search');
  });

  it('says what is missing before asking about the lines', async () => {
    await openEditor();
    await paste('');
    await save();
    expect(confirm).not.toHaveBeenCalled();
    expect(route()).toBe('MealEditor');
  });
});

describe.each([
  ['searches for a line that found nothing', 'Search', { query: 'salt' }],
  [
    'opens the food a line found',
    'FoodDetail',
    {
      result: itemAsFood({
        name: 'Salt',
        servings: 1,
        servingLabel: '1 tsp',
        tier: 1,
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
      }),
    },
  ],
])('a line to check', (does, screenName, found) => {
  it(does, async () => {
    await openEditor();
    await run(() =>
      meals.current!.startPastedDraft({
        name: '',
        servings: null,
        items: [],
        unread: [{ text: 'salt', reason: LineProblem.NoAmount, ...found }],
      }),
    );
    await run(() => fireEvent.press(screen.getByLabelText('Add salt')));
    expect(route()).toBe(screenName);
    expect(navigation.getCurrentRoute()?.params).toMatchObject({
      pick: true,
      ...found,
    });
  });
});
