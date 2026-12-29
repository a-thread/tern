export type TernaryStackParamList = {
  /** The flock and the shared bird, or what a ternary is. `arrived`: just joined or started. */
  TernaryHome: { arrived?: boolean } | undefined;
  StartTernary: undefined;
  /** Joining a friend's ternary with its invite code; `code` comes from a join link. */
  JoinTernary: { code?: string } | undefined;
  RecipeSwap: undefined;
  /** One recipe: a dish at the swap, or one you kept (`id` is the dish's either way). */
  Recipe: { id: string };
  Postcards: undefined;
  TernarySettings: undefined;
  AboutTernary: undefined;
};
