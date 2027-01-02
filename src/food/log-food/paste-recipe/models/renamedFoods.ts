import { RenamedBaking } from './renamedBaking';
import { RenamedMeatAndDairy } from './renamedMeatAndDairy';
import { RenamedPantry } from './renamedPantry';
import { RenamedProduce } from './renamedProduce';
import { RenamedSeasonings } from './renamedSeasonings';

export class RenamedFoods {
  // Recipe words the list files under another name. Kept here so food search isn't changed.
  // Rules run in this order, each on what the ones before it made of the name.
  static readonly RENAMED: [RegExp, string][] = [
    // Words to drop first, so the rules for a food see its name without them.
    [/^(?:(?:low|lower|reduced|no)[- ]sodium) /i, ''],
    [/^((extra[- ])?lean |organic )+(?=ground )/i, ''],
    [/^(inch|") (piece|knob) /i, ''],
    ...RenamedProduce.RENAMED,
    ...RenamedBaking.RENAMED,
    ...RenamedSeasonings.RENAMED,
    ...RenamedMeatAndDairy.RENAMED,
    ...RenamedPantry.RENAMED,
  ];
}
