import { act, renderHook } from '@testing-library/react-native';
import type { GestureResponderEvent } from 'react-native';

import { NO_ZOOM } from '../utils/mapZoom';
import { useMapZoom } from './useMapZoom';

describe('useMapZoom', () => {
  it('places a touch where the map is now, not where it was laid out', () => {
    const { result } = renderHook(() =>
      useMapZoom({
        width: 340,
        height: 200,
        home: NO_ZOOM,
        resetKey: 'map',
        onGestureStart: () => {},
      }),
    );
    let top = 300;
    result.current.frameProps.ref.current = {
      measure: (done: (...args: number[]) => void) =>
        done(0, 0, 340, 200, 10, top),
    } as never;
    act(() => {
      result.current.frameProps.onLayout();
    });
    top = 180; // the page scrolled up, with no new layout
    act(() => {
      result.current.frameProps.onTouchStart();
    });

    const tap = { nativeEvent: { pageX: 60, pageY: 230 } };
    expect(result.current.tapPoint(tap as GestureResponderEvent)).toEqual({
      x: 50,
      y: 50,
    });
  });
});
