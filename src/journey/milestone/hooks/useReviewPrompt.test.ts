import AsyncStorage from '@react-native-async-storage/async-storage';
import { renderHook, waitFor } from '@testing-library/react-native';
import * as StoreReview from 'expo-store-review';

import {
  type LedgerEvent,
  WaypointSource,
} from '@/domain/waypoints/models/waypoint';
import { useReviewPrompt } from './useReviewPrompt';

jest.mock('expo-store-review', () => ({
  isAvailableAsync: jest.fn(() => Promise.resolve(true)),
  requestReview: jest.fn(() => Promise.resolve()),
}));

const event = (source: WaypointSource): LedgerEvent => ({
  source,
  day: '2026-12-12',
  points: 5,
});

const open = (source: WaypointSource) =>
  renderHook(() => useReviewPrompt([event(source)]));

describe('useReviewPrompt', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  const DAY_MS = 24 * 60 * 60 * 1000;
  const settle = () => new Promise((done) => setTimeout(done, 0));
  const closeCard = async () => {
    open(WaypointSource.Water).unmount();
    await settle();
  };
  const daysLater = (days: number) =>
    jest
      .spyOn(Date, 'now')
      .mockReturnValue(Date.UTC(2026, 11, 12) + days * DAY_MS);

  afterEach(() => jest.restoreAllMocks());

  it('waits a year before asking again', async () => {
    daysLater(0);
    await closeCard();
    daysLater(364);
    await closeCard();
    expect(StoreReview.requestReview).toHaveBeenCalledTimes(1);
    daysLater(365);
    await closeCard();
    expect(StoreReview.requestReview).toHaveBeenCalledTimes(2);
  });

  it('does not start the wait when the request fails', async () => {
    jest
      .mocked(StoreReview.requestReview)
      .mockRejectedValueOnce(new Error('no'));
    await closeCard();
    await closeCard();
    expect(StoreReview.requestReview).toHaveBeenCalledTimes(2);
  });

  it('starts the wait while the sheet is still up', async () => {
    jest
      .mocked(StoreReview.requestReview)
      .mockReturnValueOnce(new Promise(() => {}));
    await closeCard();
    await closeCard();
    expect(StoreReview.requestReview).toHaveBeenCalledTimes(1);
  });

  it('ignores a date ahead of the clock', async () => {
    daysLater(1000);
    await closeCard();
    daysLater(0);
    await closeCard();
    expect(StoreReview.requestReview).toHaveBeenCalledTimes(2);
  });

  it('stays quiet when the last ask cannot be read', async () => {
    jest.mocked(AsyncStorage.getItem).mockRejectedValueOnce(new Error('no'));
    await closeCard();
    expect(StoreReview.requestReview).not.toHaveBeenCalled();
  });

  it('asks once the card closes, not while it is up', async () => {
    const card = open(WaypointSource.Water);
    await settle();
    expect(StoreReview.isAvailableAsync).not.toHaveBeenCalled();
    card.unmount();
    await waitFor(() => expect(StoreReview.requestReview).toHaveBeenCalled());
  });

  it('stays quiet after a weigh-in', async () => {
    open(WaypointSource.Weight).unmount();
    await settle();
    expect(StoreReview.isAvailableAsync).not.toHaveBeenCalled();
  });

  it('stays quiet when the latest day has a weigh-in, in any order', async () => {
    const events = [
      { ...event(WaypointSource.Weight), day: '2026-12-13' },
      { ...event(WaypointSource.Water), day: '2026-12-13' },
      event(WaypointSource.Water),
    ];
    renderHook(() => useReviewPrompt(events)).unmount();
    await settle();
    expect(StoreReview.isAvailableAsync).not.toHaveBeenCalled();
  });

  it('asks when the only weigh-in was an earlier day', async () => {
    const events = [
      { ...event(WaypointSource.Water), day: '2026-12-13' },
      event(WaypointSource.Weight),
    ];
    renderHook(() => useReviewPrompt(events)).unmount();
    await waitFor(() => expect(StoreReview.requestReview).toHaveBeenCalled());
  });

  it('asks nothing where the store has no review sheet', async () => {
    jest.mocked(StoreReview.isAvailableAsync).mockResolvedValueOnce(false);
    open(WaypointSource.Water).unmount();
    await settle();
    expect(StoreReview.isAvailableAsync).toHaveBeenCalled();
    expect(StoreReview.requestReview).not.toHaveBeenCalled();
  });
});
