import { useSettings } from '../../settings/SettingsContext';

export function useFoodDisplay() {
  const { settings } = useSettings();
  const tracksNutrients =
    settings.trackFood && (settings.trackCalories || settings.trackMacros);
  return {
    showTiers: settings.showTiers,
    showTierNumber: settings.showTierNumber,
    // With tracking off, "show calorie counts" has nothing to decide.
    showCalories:
      settings.trackFood && settings.trackCalories && settings.showCalories,
    /** Recorded even when hidden, so food entry still asks or they'd save as zero. */
    tracksCalories: settings.trackFood && settings.trackCalories,
    /** Protein, carbs and fat; tracked on their own switch, apart from calories. */
    showMacros: settings.trackFood && settings.trackMacros,
    /** Fiber grams, a fourth macro: only while macros are tracked. */
    showFiber:
      settings.trackFood && settings.trackMacros && settings.trackFiber,
    tracksNutrients,
    hasIntakeSummary:
      tracksNutrients || (settings.trackFood && settings.showTiers),
  };
}
