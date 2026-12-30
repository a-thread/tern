import React, { useEffect } from 'react';
import { Text } from 'react-native';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { gradients } from '../../theme';
import { PopupCard } from './PopupCard';

const Stack = createNativeStackNavigator();
const closed = jest.fn();

function Card() {
  useEffect(() => closed, []);
  return <PopupCard colors={gradients.journey}>{null}</PopupCard>;
}

describe('PopupCard', () => {
  it('closes on the way to Journey, rather than staying underneath', async () => {
    const ui = render(
      <NavigationContainer
        initialState={{ routes: [{ name: 'Tabs' }, { name: 'Card' }] }}
      >
        <Stack.Navigator>
          <Stack.Screen name='Tabs'>{() => <Text>Tabs</Text>}</Stack.Screen>
          <Stack.Screen name='Card' component={Card} />
        </Stack.Navigator>
      </NavigationContainer>,
    );
    fireEvent.press(await ui.findByText('See your journey ›'));
    await waitFor(() => expect(closed).toHaveBeenCalled());
  });

  it('lets a tap on the sky behind the card still close it', async () => {
    const ui = render(
      <NavigationContainer
        initialState={{ routes: [{ name: 'Tabs' }, { name: 'Card' }] }}
      >
        <Stack.Navigator>
          <Stack.Screen name='Tabs'>{() => <Text>Tabs</Text>}</Stack.Screen>
          <Stack.Screen name='Card'>
            {() => (
              <PopupCard colors={gradients.journey} sky={<Text>birds</Text>}>
                {null}
              </PopupCard>
            )}
          </Stack.Screen>
        </Stack.Navigator>
      </NavigationContainer>,
    );
    fireEvent.press(await ui.findByText('birds'));
    await waitFor(() => expect(ui.queryByText('birds')).toBeNull());
  });
});
