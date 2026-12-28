import React from 'react';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { createMemoryBackend } from '../BackendContext';
import { ToastProvider } from '@shared/state/ToastContext';
import { SettingsProvider } from '../domain/settings/SettingsContext';
import { WaypointsProvider } from '../domain/waypoints/WaypointsContext';
import { JourneyView } from '../domain/settings/models/journeyView';
import { SubscriptionProvider } from '../domain/subscription/SubscriptionContext';
import { TernaryProvider } from '../domain/ternary/TernaryContext';
import { createMemorySubscriptionRepository } from '../domain/subscription/subscription.repository';
import type { SubscriptionStatus } from '../domain/subscription/models/subscription';
import JourneyScreen from './JourneyScreen';

const mockNavigate = jest.fn();
jest.mock('../domain/activity/ActivityContext', () => ({
  useActivity: () => ({ goalReachable: true }),
}));
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockNavigate, goBack: jest.fn() }),
  useIsFocused: () => true,
}));
// Replaying the route on focus needs a navigator; the order of the list doesn't.
jest.mock('@shared/hooks/useReplayOnFocus', () => ({
  useReplayOnFocus: () => 0,
}));
jest.mock('./hooks/useLightStatusBar', () => ({
  useLightStatusBar: () => {},
}));
let mockWide = false;
jest.mock('./hooks/useWideLayout', () => ({ useWideLayout: () => mockWide }));
afterEach(() => {
  mockWide = false;
});

const metrics = {
  frame: { x: 0, y: 0, width: 360, height: 800 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

function open(status?: SubscriptionStatus) {
  const backend = createMemoryBackend();
  render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ToastProvider>
        <SubscriptionProvider
          repo={createMemorySubscriptionRepository(status)}
          userId={null}
        >
          <SettingsProvider repo={backend.settings}>
            <WaypointsProvider repo={backend.waypoints}>
              <TernaryProvider>
                <JourneyScreen />
              </TernaryProvider>
            </WaypointsProvider>
          </SettingsProvider>
        </SubscriptionProvider>
      </ToastProvider>
    </SafeAreaProvider>,
  );
  return backend;
}

// The sample total (3,600) has passed Iceland, the stopover and the Azores, and is headed to the Canary Islands.
describe('Journey total', () => {
  it('says how many days earned waypoints, and explains them when tapped', async () => {
    open();
    const total = await screen.findByLabelText(
      /^3,600 waypoints, earned on \d+ days?$/,
    );
    expect(screen.getByText(/^waypoints · earned on \d+ days?$/)).toBeTruthy();
    fireEvent.press(total);
    expect(mockNavigate).toHaveBeenCalledWith('WaypointsInfo');
  });
});

describe('Journey stops', () => {
  it('lists the stop being headed to first, then the ones passed, newest first', async () => {
    open();
    await screen.findByText('Stops');
    const names = screen
      .getAllByText(
        /^(The Canary Islands|The Azores|The North Atlantic stopover|Iceland)$/,
      )
      .map((node) => node.props.children);
    // The Canary Islands twice: the next-milestone card, then the top of the list.
    expect(names).toEqual([
      'The Canary Islands',
      'The Canary Islands',
      'The Azores',
      'The North Atlantic stopover',
      'Iceland',
    ]);
  });

  it('opens where the route comes from, from the info button by the stops', async () => {
    open();
    fireEvent.press(await screen.findByLabelText('Where the route comes from'));
    expect(mockNavigate).toHaveBeenCalledWith('RouteInfo');
  });
});

describe('Journey on a wide screen', () => {
  it('puts the map beside the stops instead of above them', async () => {
    mockWide = true;
    open();
    await screen.findByText('Stops');
    expect(screen.getByTestId('journey-map')).toBeTruthy();
    expect(
      StyleSheet.flatten(screen.getByTestId('journey').props.style),
    ).toMatchObject({
      flexDirection: 'row',
    });
  });

  it('fits the map inside the height its column has left, at its own proportions', async () => {
    mockWide = true;
    open();
    await screen.findByText('Stops');
    // A short, wide space, as on a phone turned sideways: the height is what limits it.
    fireEvent(screen.getByTestId('journey-map-room'), 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: 400, height: 100 } },
    });
    // The flat map is 340 wide for every 200 tall.
    const fitted = screen.getByTestId('journey-map-room').children[0];
    expect(
      typeof fitted === 'string'
        ? null
        : StyleSheet.flatten(fitted.props.style),
    ).toEqual({
      width: 170,
    });
  });

  it('stacks them on a phone', async () => {
    open();
    await screen.findByText('Stops');
    expect(
      StyleSheet.flatten(screen.getByTestId('journey').props.style)
        .flexDirection,
    ).toBeUndefined();
  });
});

describe('Journey trail color', () => {
  const plus = {
    active: true,
    renews: true,
    expiresAt: '2027-11-01T12:00:00.000Z',
  };

  it('offers a Supporter the choice of trail color, under the map', async () => {
    open({ ...plus, supporter: true });
    fireEvent.press(await screen.findByLabelText('Choose your trail color'));
    expect(mockNavigate).toHaveBeenCalledWith('Trail');
  });

  it('offers it to nobody else', async () => {
    open({ ...plus, supporter: false });
    await screen.findByText('Stops');
    expect(screen.queryByLabelText('Choose your trail color')).toBeNull();
  });

  it('opens a passed stop’s card from its row', async () => {
    open();
    await screen.findByText('Iceland');
    fireEvent.press(screen.getByText('Iceland'));
    expect(mockNavigate).toHaveBeenCalledWith('Destination', {
      waypoints: 760,
    });
  });
});

describe('Journey map zoom', () => {
  const tap = { nativeEvent: { pageX: 120, pageY: 60 } };
  const map = () =>
    screen.getByLabelText(
      'Map of the migration. Heading to The Canary Islands',
    );

  /**
   * Gives the map a size, as laying it out on a phone would. Called directly: fireEvent skips a
   * view whose touch handler turns down a touch at the start, which the pinch handler does.
   */
  const layOut = () =>
    act(async () =>
      screen.getByTestId('journey-map').props.onLayout({
        nativeEvent: { layout: { width: 340, height: 200 } },
      }),
    );

  /** Stop names shown on the map: a tapped stop's label, the only text of this shape there. */
  const mapLabels = () => screen.queryAllByText(/^Next: /);

  it('names a stop on a single tap, once no second tap has come', async () => {
    open();
    await screen.findByLabelText(
      'Map of the migration. Heading to The Canary Islands',
    );
    await layOut();
    // On the close-up the next stop is right of centre; tap it.
    jest.useFakeTimers();
    try {
      await act(async () =>
        fireEvent.press(map(), { nativeEvent: { pageX: 212, pageY: 84 } }),
      );
      expect(mapLabels()).toHaveLength(0);
      await act(async () => jest.advanceTimersByTime(350));
      expect(mapLabels()).toHaveLength(1);
    } finally {
      jest.useRealTimers();
    }
  });

  it('shows no stop name on a double tap', async () => {
    open();
    await screen.findByLabelText(
      'Map of the migration. Heading to The Canary Islands',
    );
    await layOut();
    jest.useFakeTimers();
    try {
      await act(async () => {
        fireEvent.press(map(), tap);
        fireEvent.press(map(), tap);
      });
      await act(async () => jest.advanceTimersByTime(350));
      expect(mapLabels()).toHaveLength(0);
    } finally {
      jest.useRealTimers();
    }
  });

  it('opens close up on the leg, and a double tap goes out to the whole route and back', async () => {
    open();
    await screen.findByLabelText(
      'Map of the migration. Heading to The Canary Islands',
    );
    await layOut();
    expect(screen.getByLabelText('Show the whole route')).toBeTruthy();
    await act(async () => {
      fireEvent.press(map(), tap);
      fireEvent.press(map(), tap);
    });
    expect(screen.getByLabelText('Zoom to the tern')).toBeTruthy();
    await act(async () => {
      fireEvent.press(map(), tap);
      fireEvent.press(map(), tap);
    });
    expect(screen.getByLabelText('Show the whole route')).toBeTruthy();
  });

  it('stays on the whole route, or the close-up, when switching to the globe and back', async () => {
    open();
    await screen.findByLabelText(
      'Map of the migration. Heading to The Canary Islands',
    );
    await layOut();
    // The close-up carries over.
    await act(async () => fireEvent.press(screen.getByLabelText('Globe')));
    await layOut();
    expect(screen.getByLabelText('Show the whole route')).toBeTruthy();
    // So does the whole route, both ways.
    await act(async () =>
      fireEvent.press(screen.getByLabelText('Show the whole route')),
    );
    await act(async () => fireEvent.press(screen.getByLabelText('Flat map')));
    await layOut();
    expect(screen.getByLabelText('Zoom to the tern')).toBeTruthy();
    await act(async () => fireEvent.press(screen.getByLabelText('Globe')));
    await layOut();
    expect(screen.getByLabelText('Zoom to the tern')).toBeTruthy();
  });

  it('has a button that does the same', async () => {
    open();
    await screen.findByLabelText(
      'Map of the migration. Heading to The Canary Islands',
    );
    await layOut();
    await act(async () =>
      fireEvent.press(screen.getByLabelText('Show the whole route')),
    );
    await act(async () =>
      fireEvent.press(screen.getByLabelText('Zoom to the tern')),
    );
    expect(screen.getByLabelText('Show the whole route')).toBeTruthy();
  });

  it('zooms for screen readers too', async () => {
    open();
    await screen.findByLabelText(
      'Map of the migration. Heading to The Canary Islands',
    );
    await layOut();
    await act(async () =>
      fireEvent.press(screen.getByLabelText('Show the whole route')),
    );
    await act(async () =>
      fireEvent(map(), 'accessibilityAction', {
        nativeEvent: { actionName: 'zoomIn' },
      }),
    );
    expect(screen.getByLabelText('Show the whole route')).toBeTruthy();
    for (let i = 0; i < 4; i++) {
      await act(async () =>
        fireEvent(map(), 'accessibilityAction', {
          nativeEvent: { actionName: 'zoomOut' },
        }),
      );
    }
    expect(screen.getByLabelText('Zoom to the tern')).toBeTruthy();
  });
});

describe('Journey map', () => {
  it('starts on the flat map, heading to the next stop', async () => {
    open();
    expect(
      await screen.findByLabelText(
        'Map of the migration. Heading to The Canary Islands',
      ),
    ).toBeTruthy();
    expect(
      screen.getByLabelText('Flat map').props.accessibilityState,
    ).toMatchObject({ selected: true });
  });

  it('switches to the globe and remembers it', async () => {
    const backend = open();
    await screen.findByLabelText('Globe');
    await act(async () => fireEvent.press(screen.getByLabelText('Globe')));
    expect(
      screen.getByLabelText('Globe').props.accessibilityState,
    ).toMatchObject({ selected: true });
    await waitFor(async () =>
      expect((await backend.settings.load())?.journeyView).toBe(
        JourneyView.Globe,
      ),
    );
  });
});
