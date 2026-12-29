---
paths:
  - 'src/**/*.tsx'
  - 'src/**/hooks/**/*.ts'
  - 'App.tsx'
---

# UI

- **Words come from language files**: anything a person reads or hears is a key in
  `src/shared/i18n/en/`, read with `t('tab.group.key', { value })`; lint rejects words written into
  JSX. Whole sentences, `_one`/`_other` for plurals, and never a stored value on screen
  (`mealWord(meal)`). Numbers go through `formatNumber`. See `docs/translation.md`.
- **Light and dark**: colors and typography come from `useTheme()`, and a stylesheet that uses them
  from `themedStyles(({ colors }) => StyleSheet.create({…}))` (`@shared/theme/useTheme`). Outside a
  component, store a `ColorToken` name and look it up when rendering.
- **Tokens, not literals**: use the theme's `colors.danger` and `typography.caption`, and fonts, radii
  and spacing from `@shared/theme` (`space.md`). Don't hand-write a font/size/color combo that
  a `typography` token already covers.
- **Artwork keeps its colors**: the fills and strokes of a drawing (ice, driftwood, a glass of water)
  stay beside it. Anything that's text, a surface or a control uses a token.
- **Confirmations** use `confirm()` from `@shared/utils/confirm`, not `Alert.alert` directly.
- Navigation: `useRootNavigation()` / `useSettingsNavigation()` / `useTrendsNavigation()`, not a hand-typed `useNavigation<…>()`.
- **Health app names**: say "Apple Health" or "Health Connect" in the UI with `healthAppName()`, never a literal.

## Design and copy

- **Mock first**: before building a new screen or a visible redesign, show a mockup of the whole page
  and wait for a yes.
- **Match what's there**: reuse the fonts, buttons, heroes and animations of the closest existing
  screen before inventing new ones.
- **Few words**: UI text is short and plain enough for someone who isn't tech savvy. Cut helper text
  that repeats the screen.
- **No flicker**: don't show a default or another option while a preference or data is still loading.
- **Off means gone**: when a tracker or setting is off, nothing mentions it or depends on it. Check
  Today, Food, Trends, Settings, reminders and footers.

## Accessibility

- Every icon-only button gets an `accessibilityLabel`; buttons get `accessibilityRole='button'`.
- Inputs have an `accessibilityLabel`. Errors are shown next to the field, not only as a color.
- Touch targets use `hitSlop` when the visible control is small.
