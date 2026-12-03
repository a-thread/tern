import { LaunchSpot, launchPoint } from './launchPoint';

describe('launchPoint', () => {
  it('starts below the bottom of the screen', () => {
    const from = launchPoint({ x: 60, y: 300 }, { top: 100, width: 360 }, 800);
    expect(from.y).toBe(800 - 100 + LaunchSpot.BELOW);
  });

  it('starts off to the side with more room', () => {
    const room = { top: 0, width: 360 };
    expect(launchPoint({ x: 60, y: 0 }, room, 800).x).toBeGreaterThan(60);
    expect(launchPoint({ x: 300, y: 0 }, room, 800).x).toBeLessThan(300);
  });
});
