import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { createMemoryBackend } from '@/BackendContext';
import { SettingsProvider } from '@/domain/settings/SettingsContext';
import { initialSettings } from '@/domain/settings/models/appSettings';
import { WaypointsProvider } from '@/domain/waypoints/WaypointsContext';
import { TernaryProvider } from '@/domain/ternary/TernaryContext';
import { createMemoryTernaryRepository } from '@/domain/ternary/ternary.repository';
import { sampleTernary } from '@/domain/ternary/ternary.mock';
import { TernaryCard } from './TernaryCard';

const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockNavigate, goBack: jest.fn() }),
}));

async function open(
  hideTernary: boolean,
  repo = createMemoryTernaryRepository(sampleTernary('2026-11-10')),
) {
  const backend = createMemoryBackend();
  await backend.settings.save({ ...initialSettings, hideTernary });
  render(
    <SettingsProvider repo={backend.settings}>
      <WaypointsProvider repo={backend.waypoints}>
        <TernaryProvider repo={repo}>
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

  /** A ternary whose first reads fail, until `server.back()`. */
  function unreachable() {
    const repo = createMemoryTernaryRepository(sampleTernary('2026-11-10'));
    const mine = repo.mine;
    let down = true;
    repo.mine = async (today) => {
      if (down) throw new Error('offline');
      return mine(today);
    };
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    return { repo, back: () => (down = false) };
  }

  it("says it couldn't load, rather than offering to start one", async () => {
    const server = unreachable();
    await open(false, server.repo);

    expect(await screen.findByText("Couldn't load your ternary")).toBeTruthy();
    expect(screen.queryByText('Start or join a ternary')).toBeNull();

    server.back();
    await act(async () => fireEvent.press(screen.getByText('Try again')));

    expect(screen.getByText('Sunday Walkers')).toBeTruthy();
  });

  it('shows that a retry is running', async () => {
    const server = unreachable();
    await open(false, server.repo);
    await screen.findByText("Couldn't load your ternary");

    server.repo.mine = () => new Promise(() => {});
    fireEvent.press(screen.getByText('Try again'));

    expect(screen.getByText('Loading')).toBeTruthy();
  });

  it('shows no error for a ternary that is hidden', async () => {
    await open(true, unreachable().repo);

    expect(await screen.findByText('Your ternary is hidden')).toBeTruthy();
    expect(screen.queryByText("Couldn't load your ternary")).toBeNull();
  });
});
