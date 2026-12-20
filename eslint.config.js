const expoConfig = require('eslint-config-expo/flat');
const globals = require('globals');

module.exports = [
  ...expoConfig,
  // Edge Function entry points run on Deno (npm: imports, the Deno global); their logic
  // lives beside them in plain modules that are linted and tested like the app. The Journey
  // map generator imports map packages that are only installed while it runs. `.claude/` holds
  // other checkouts of the repo (worktrees), which aren't this one's code.
  {
    ignores: [
      '.claude/**',
      'dist/*',
      'android/*',
      'ios/*',
      '.expo/*',
      'supabase/functions/**/index.ts',
      'scripts/buildJourneyMap.ts',
      'scripts/buildFlockIcons.ts',
    ],
  },
  {
    languageOptions: { globals: { ...globals.jest } },
    rules: {
      quotes: ['error', 'single', { avoidEscape: true, allowTemplateLiterals: true }],
      'jsx-quotes': ['error', 'prefer-single'],
      // Apostrophes in JSX text are fine; escaping them only hurts readability.
      'react/no-unescaped-entities': 'off',
      // One import line per module, so the list at the top of a file stays as short as it can.
      'import/no-duplicates': 'error',
      // A chain of ternaries is a switch in disguise; use if/return or a lookup instead.
      'no-nested-ternary': 'error',
    },
  },
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      // TypeScript already checks namespace members; this rule can't follow `export *` in Expo's builds.
      'import/namespace': 'off',
      // React Compiler rules arrived with Expo SDK 58; off until the code is migrated to them.
      'react-hooks/refs': 'off',
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/immutability': 'off',
      'react-hooks/globals': 'off',
      'react-hooks/use-memo': 'off',
    },
  },
  {
    // Words people read come from src/shared/i18n/en, so every screen can be translated.
    files: ['src/**/*.tsx'],
    ignores: ['**/*.test.tsx'],
    rules: {
      // Marks, and names that stay as they are in every language.
      'react/jsx-no-literals': ['error', {
        allowedStrings: ['·', '—', '–', '-', ':', '›', '×', '+', '%', '/', '•', '✓', '✕', 'i', '☀', '❄', '━', '┅', 'g', '−', 'TERN', '– Aiden'],
      }],
      'no-restricted-syntax': ['error', ...[
        // A text prop written as a word: title='Done', or title={'Done'}.
        ...[
          '> Literal',
          '> JSXExpressionContainer > Literal',
          '> JSXExpressionContainer > TemplateLiteral > TemplateElement',
        ].map(
          (via) => `JSXAttribute[name.name=/^(title|subtitle|sub|label|placeholder|accessibilityLabel|accessibilityHint|leftLabel|rightLabel|backLabel|busyLabel|incrementLabel|decrementLabel|valueLabel|eyebrow|message|value)$/] ${via}[value=/[A-Za-z]{2}/][value!="Tern"], JSXAttribute[name.name=/^(title|subtitle|sub|label|placeholder|accessibilityLabel|accessibilityHint|leftLabel|rightLabel|backLabel|busyLabel|incrementLabel|decrementLabel|valueLabel|eyebrow|message|value)$/] ${via}[value.raw=/[A-Za-z]{2}/]`,
        ),
        // Words written inside {'…'} or a template as JSX text.
        'JSXElement > JSXExpressionContainer > Literal[value=/[A-Za-z]{2}/]',
        'JSXElement > JSXExpressionContainer > TemplateLiteral > TemplateElement[value.raw=/[A-Za-z]{2}/]',
      ].map((selector) => ({ selector, message: "Read the words from src/shared/i18n/en with t('…')." }))],
    },
  },
  {
    // Outside src (supabase functions, scripts) there is no alias to use.
    files: ['src/**/*.ts', 'src/**/*.tsx'],
    rules: {
      // Three or more levels up is a `@/` (or `@shared/`) import; eas.json sits outside src.
      'no-restricted-imports': ['error', {
        patterns: [{
          group: ['../../../**', '!../../../eas.json'],
          message: "Use the '@/' alias (or '@shared/') instead of a long ../ chain.",
        }],
      }],
    },
  },
];
