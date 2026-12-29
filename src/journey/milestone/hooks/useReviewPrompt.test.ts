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
  beforeEach(() => jest.clearAllMocks());

  it('asks once the card closes, not while it is up', async () => {
    const card = open(WaypointSource.Water);
    expect(StoreReview.isAvailableAsync).not.toHaveBeenCalled();
    card.unmount();
    await waitFor(() => expect(StoreReview.requestReview).toHaveBeenCalled());
  });

  it('stays quiet after a weigh-in', () => {
    open(WaypointSource.Weight).unmount();
    expect(StoreReview.isAvailableAsync).not.toHaveBeenCalled();
  });

  it('stays quiet when the latest day has a weigh-in, in any order', () => {
    const events = [
      { ...event(WaypointSource.Weight), day: '2026-12-13' },
      { ...event(WaypointSource.Water), day: '2026-12-13' },
      event(WaypointSource.Water),
    ];
    renderHook(() => useReviewPrompt(events)).unmount();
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
    await waitFor(() => expect(StoreReview.isAvailableAsync).toHaveBeenCalled());
    expect(StoreReview.requestReview).not.toHaveBeenCalled();
  });
});
