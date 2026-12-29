import { Units } from '@shared/utils/units';

export const settingsSeed = {
  units: Units.Imperial as Units,
  stepGoal: 4800,
  calorieTarget: 2100,
  macroTargets: { protein: 119, carbs: 253, fat: 62 },
  showTiers: true,
  showCalories: true,
};
