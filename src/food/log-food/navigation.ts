import type { Meal } from '../../domain/food/models/foodEntry';
import type { SearchResult } from '../../domain/food/sources/searchResult';

/** `pick` adds to the meal being edited instead of the log. */
export type LogFoodStackParamList = {
  Search: { meal: Meal; pick?: boolean; query?: string };
  BarcodeScan: { meal: Meal; pick?: boolean };
  /** `itemIndex` edits that food of the meal being built. */
  FoodDetail: {
    meal: Meal;
    result: SearchResult;
    pick?: boolean;
    itemIndex?: number;
  };
  /** `barcode` is a scan that wasn't found; the food made here is remembered for it. */
  ManualFoodEntry: {
    meal: Meal;
    name?: string;
    pick?: boolean;
    barcode?: string;
  };
  SavedMeal: { meal: Meal; mealId: string };
  /** `recentId` is a RecentMeal id: the day and meal it was logged as. */
  RecentMeal: { meal: Meal; recentId: string };
  PasteRecipe: undefined;
  MealEditor: undefined;
  MealReview: { meal: Meal };
};
