import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { createMemoryBackend } from '@/BackendContext';
import { SettingsProvider } from '@/domain/settings/SettingsContext';
import { initialSettings } from '@/domain/settings/models/appSettings';
import { WaypointsProvider } from '@/domain/waypoints/WaypointsContext';
import { TernaryProvider } from '@/domain/ternary/TernaryContext';
import { createMemoryTernaryRepository } from '@/domain/ternary/ternary.repository';
import { sampleTernary } from '@/domain/ternary/ternary.mock';
import { mockPlus } from '@/domain/subscription/subscription.mock';
import { TernaryCard } from './TernaryCard';

jest.mock(
  '@/domain/subscription/SubscriptionContext',
  () =>
    jest.requireActual('@/domain/subscription/subscription.mock')
      .subscriptionContextMock,
);
const mockNavigate = jest.fn();
let mockSession: object | null = null;
jest.mock('@/domain/auth/AuthContext', () => ({
  useAuth: () => ({ session: mockSession, openSignIn: jest.fn() }),
}));
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockNavigate, goBack: jest.fn() }),
}));

async function open(hideTernary: boolean) {
  const backend = createMemoryBackend();
  await backend.settings.save({ ...initialSettings, hideTernary });
  render(
    <SettingsProvider repo={backend.settings}>
      <WaypointsProvider repo={backend.waypoints}>
        <TernaryProvider
          repo={createMemoryTernaryRepository(sampleTernary('2026-11-10'))}
        >
          <TernaryCard />
        </TernaryProvider>
      </WaypointsProvider>
    </SettingsProvider>,
  );
}

describe('TernaryCard', () => {
  it('opens the ternary from Journey', async () => {
    await open(false);
    fireEvent.press(await screen.findByText('Sunday Walkers'));
    expect(mockNavigate).toHaveBeenCalledWith('Ternary');
  });

  it('keeps a way back while the ternary is hidden', async () => {
    await open(true);
    expect(screen.queryByText('Sunday Walkers')).toBeNull();
    fireEvent.press(await screen.findByText('Your ternary is hidden'));
    expect(await screen.findByText('Sunday Walkers')).toBeTruthy();
  });
});

describe('TernaryCard without an account with Plus', () => {
  it('says what a ternary is, leads to Plus, and can be hidden', async () => {
    mockPlus.active = false;
    const backend = createMemoryBackend();
    await backend.settings.save(initialSettings);
    render(
      <SettingsProvider repo={backend.settings}>
        <WaypointsProvider repo={backend.waypoints}>
          <TernaryProvider>
            <TernaryCard />
          </TernaryProvider>
        </WaypointsProvider>
      </SettingsProvider>,
    );
    fireEvent.press(await screen.findByText('A few friends, one shared bird'));
    expect(mockNavigate).toHaveBeenCalledWith('Plus');
    fireEvent.press(screen.getByText('Hide'));
    expect(screen.queryByText('A few friends, one shared bird')).toBeNull();
  });

  it('asks someone with Plus to make an account, with nothing to hide', async () => {
    mockPlus.active = true;
    const backend = createMemoryBackend();
    await backend.settings.save(initialSettings);
    render(
      <SettingsProvider repo={backend.settings}>
        <WaypointsProvider repo={backend.waypoints}>
          <TernaryProvider>
            <TernaryCard />
          </TernaryProvider>
        </WaypointsProvider>
      </SettingsProvider>,
    );
    expect(
      await screen.findByText(
        'You have Plus. Make an account to fly with friends.',
      ),
    ).toBeTruthy();
    expect(screen.queryByText('Hide')).toBeNull();
  });

  it('offers nothing to a subscriber whose account is running on the phone', async () => {
    mockPlus.active = true;
    mockSession = { user: { id: 'me' } };
    const backend = createMemoryBackend();
    await backend.settings.save(initialSettings);
    render(
      <SettingsProvider repo={backend.settings}>
        <WaypointsProvider repo={backend.waypoints}>
          <TernaryProvider>
            <TernaryCard />
          </TernaryProvider>
        </WaypointsProvider>
      </SettingsProvider>,
    );
    await act(async () => {});
    expect(screen.queryByText('A few friends, one shared bird')).toBeNull();
    mockSession = null;
  });
});
