import { Loop, loopPose } from './loopPose';

const STILL = { dx: 0, dy: 0, turn: 0 };

it('leaves the bird on the trail outside the loop', () => {
  expect(loopPose(0)).toEqual(STILL);
  expect(loopPose(Loop.FROM)).toEqual(STILL);
  expect(loopPose(Loop.TO)).toEqual(STILL);
  expect(loopPose(1)).toEqual(STILL);
});

it('is upside down at the top, half way round', () => {
  const top = loopPose((Loop.FROM + Loop.TO) / 2);
  expect(top.dx).toBeCloseTo(0);
  expect(top.dy).toBeCloseTo(-2 * Loop.RADIUS);
  expect(top.turn).toBeCloseTo(-180);
});
