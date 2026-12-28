import { lightColors } from '@shared/theme/palette';
import { TrailColor } from '../../domain/settings/models/trailColor';

/** All light enough for Journey's sky, which is dark in both modes. */
export const TRAIL_PALETTE: Record<TrailColor, string> = {
  [TrailColor.Arctic]: lightColors.route,
  [TrailColor.MidnightSun]: lightColors.sunLight,
  [TrailColor.Glacier]: lightColors.waterLight,
  [TrailColor.Twilight]: lightColors.violetTint,
};
