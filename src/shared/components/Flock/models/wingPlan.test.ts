import { Wingbeat } from '../../BirdArt/models/wingbeat';
import { planWings, type Flier } from './wingPlan';

/** Flies a circle: half a lap heading right, half heading left. */
const circling: Flier = {
  lapMs: 6000,
  speed: 2,
  headings: Array.from({ length: 241 }, (_, i) => i * 1.5),
  seamMs: 6000,
};
const level: Flier = { ...circling, headings: circling.headings.map(() => 0) };

const pairs = (flier: Flier) => {
  const steps = planWings(flier);
  return steps.slice(1).map((step, i) => [steps[i], step]);
};

describe('planWings', () => {
  it('rolls over only with the wings right up, onto its mirror image with them down', () => {
    const rolls = pairs(circling).filter(([a, b]) => a.side !== b.side);
    expect(rolls.map(([, b]) => Math.round(b.from))).toEqual([1500, 4500]);
    rolls.forEach(([a, b]) => {
      expect(a.frame).toBe(Wingbeat.TOP);
      expect(b.frame).toBe(Wingbeat.BOTTOM);
    });
  });

  it('never skips a frame of the beat in between', () => {
    pairs(circling)
      .filter(([a, b]) => a.side === b.side && b.from > 0)
      .forEach(([a, b]) => {
        const next = (a.frame + 1) % Wingbeat.FRAME_COUNT;
        // The step a lap opens on carries on from the end of the last one.
        expect([next, a.from === 0 ? a.frame : next]).toContain(b.frame);
      });
  });

  it('carries on from the end of one lap into the next', () => {
    const steps = planWings(circling);
    const { frame, side } = steps[steps.length - 1];
    expect(steps[0]).toEqual({ from: 0, frame, side });
  });

  it('stays belly down whichever way it flies', () => {
    planWings(circling).forEach(({ from, side }) => {
      const left = from >= 1500 && from < 4499;
      expect(side).toBe(left ? -1 : 1);
    });
  });

  it('rests in short glides on the level, with the wings coming down', () => {
    const rests = pairs(level).filter(([a, b]) => b.from - a.from > 120);
    expect(rests.length).toBeGreaterThan(2);
    rests.forEach(([a, b]) => {
      expect(Wingbeat.LEVEL).toContain(a.frame);
      expect(b.from - a.from).toBeLessThan(400);
    });
  });

  it('works rather than gliding on a climb', () => {
    const climbing = { ...level, headings: level.headings.map(() => -60) };
    const longest = Math.max(
      ...pairs(climbing).map(([a, b]) => b.from - a.from),
    );
    expect(longest).toBeLessThan(120);
  });
});
