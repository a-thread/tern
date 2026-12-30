/** Keyframes for `Animated`: `values[i]` at time `at[i]`, a fraction (0–1) of the animation. */
export interface Keys {
  at: number[];
  values: number[];
}

/** The width of a cut. Any wider and a drawn frame can land inside it, showing half of each value. */
const CUT = 1e-9;

/** Holds each value until the next one starts, without easing between them. `starts` begins at 0. */
export function stepKeys(starts: number[], values: number[]): Keys {
  const keys: Keys = { at: [0], values: [values[0]] };
  for (let i = 1; i < starts.length; i++) {
    if (values[i] === values[i - 1]) continue;
    const before = Math.max(keys.at[keys.at.length - 1], starts[i] - CUT);
    keys.at.push(before, starts[i]);
    keys.values.push(values[i - 1], values[i]);
  }
  keys.at.push(1);
  keys.values.push(values[values.length - 1]);
  return keys;
}
