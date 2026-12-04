import { useColorScheme } from 'react-native';

import { darkTheme, lightTheme, type Theme } from './themes';

/** Follows the phone's light or dark setting, and changes with it. */
export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? darkTheme : lightTheme;
}

/** A stylesheet that uses theme colours: built once per theme, read with the hook it returns. */
export function themedStyles<T>(create: (theme: Theme) => T): () => T {
  const built = new Map<Theme, T>();
  return function useStyles() {
    const theme = useTheme();
    let styles = built.get(theme);
    if (!styles) {
      styles = create(theme);
      built.set(theme, styles);
    }
    return styles;
  };
}
