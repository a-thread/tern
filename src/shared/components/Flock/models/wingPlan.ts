import { Wingbeat } from '../../BirdArt/models/wingbeat';

/** What the bird shows from `from`, in ms, until the next step. */
export interface WingStep {
  from: number;
  frame: number;
  /** 1 flying right and -1 flying left, so the bird stays belly down. */
  side: number;
}

export interface Flier {
  /** The time for one lap, in ms. */
  lapMs: number;
  /** Wingbeat speed on the level: 1 is the sprite's own. */
  speed: number;
  /**
   * Headings in degrees at even steps through the lap, both ends included. 0 is flying right,
   * clockwise is positive, and it carries on past 360 instead of jumping back.
   */
  headings: number[];
  /** When it starts its path over: where a bird that never turns around can miss a beat unseen. */
  seamMs: number;
}

class Effort {
  /** How much quicker than level the wings beat climbing straight up, and slower diving. */
  static readonly CLIMB = 0.12;
  /** Every how many beats a bird rests on the way down, unless it's climbing. */
  static readonly GLIDE_EVERY = 3;
  static readonly GLIDE_MS = 320;
  /** How long the wings stay spread either side of rolling over. */
  static readonly SPREAD_MS = 60;
}

const sin = (degrees: number) => Math.sin((degrees * Math.PI) / 180);
const sideOf = (heading: number) =>
  Math.cos((heading * Math.PI) / 180) < 0 ? -1 : 1;

function headingAt({ lapMs, headings }: Flier, ms: number): number {
  const step = ((ms % lapMs) / lapMs) * (headings.length - 1);
  const i = Math.floor(step);
  return headings[i] + (headings[i + 1] - headings[i]) * (step - i);
}

/** When the bird passes through straight up or down, and so has to roll over. */
function turnarounds({ lapMs, headings }: Flier): number[] {
  const stepMs = lapMs / (headings.length - 1);
  return headings.slice(1).flatMap((next, i) => {
    const last = headings[i];
    if (sideOf(last) === sideOf(next)) return [];
    const upright = 180 * Math.round((last + next) / 360 - 0.5) + 90;
    return [(i + (upright - last) / (next - last)) * stepMs];
  });
}

type Stroke = { frame: number; ms: number };

/** The strokes from one roll to the next, starting with the wings down and ending with them up. */
function strokesBetween(from: number, to: number, flier: Flier): Stroke[] {
  const strokes: Stroke[] = [];
  let now = from;
  const add = (frame: number, extra = 0) => {
    const effort = 1 + Effort.CLIMB * sin(headingAt(flier, now));
    const ms = (Wingbeat.FRAME_MS[frame] * effort) / flier.speed + extra;
    strokes.push({ frame, ms });
    now += ms;
  };
  const spread = Effort.SPREAD_MS;
  for (let f = Wingbeat.BOTTOM; f < Wingbeat.FRAME_COUNT; f++)
    add(f, f === Wingbeat.BOTTOM ? spread : 0);
  const beatMs = Wingbeat.BEAT_MS / flier.speed;
  // Sooner a slower beat than a frantic one: another only when most of it fits.
  for (let beat = 1; now + spread + beatMs * 0.7 < to; beat++) {
    const rests =
      beat % Effort.GLIDE_EVERY === 2 &&
      sin(headingAt(flier, now)) > -0.2 &&
      now + spread + beatMs + Effort.GLIDE_MS < to;
    for (let f = 0; f < Wingbeat.FRAME_COUNT; f++) {
      const level = Wingbeat.LEVEL.includes(f);
      add(f, rests && level ? Effort.GLIDE_MS / Wingbeat.LEVEL.length : 0);
    }
  }
  add(Wingbeat.TOP, spread);
  // Stretched or squeezed a little, so the wings are right up as the bird turns around.
  const fit = (to - from) / (now - from);
  return strokes.map(({ frame, ms }) => ({ frame, ms: ms * fit }));
}

/**
 * One lap of wingbeats. A bird rolls over with its wings right up, by cutting to its mirror image
 * with them right down: they stay on the same side of the sky, so the roll is lost in the beat.
 */
export function planWings(flier: Flier): WingStep[] {
  const { lapMs, seamMs } = flier;
  const turns = turnarounds(flier);
  const starts = turns.length > 0 ? turns : [seamMs];
  const steps = starts.flatMap((start, i) => {
    const end = starts[i + 1] ?? starts[0] + lapMs;
    const side = sideOf(headingAt(flier, (start + end) / 2));
    let from = start;
    return strokesBetween(start, end, flier).map(({ frame, ms }) => {
      const step = { from: from % lapMs, frame, side };
      from += ms;
      return step;
    });
  });
  steps.sort((a, b) => a.from - b.from);
  return steps[0].from === 0
    ? steps
    : [{ ...steps[steps.length - 1], from: 0 }, ...steps];
}
