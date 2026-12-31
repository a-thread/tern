import { darkColors } from '../theme/palette';
import { useTheme } from '../theme/useTheme';

class LandingSheets {
  static readonly LIGHT = require('../../../assets/tern-landing.png');
  static readonly DARK = require('../../../assets/tern-landing-dark.png');
}

/** The landing tern's sheet: on the dark page its navy cap is lifted to slate so it still shows. */
export function useLandingSheet() {
  const { colors } = useTheme();
  return colors === darkColors ? LandingSheets.DARK : LandingSheets.LIGHT;
}
