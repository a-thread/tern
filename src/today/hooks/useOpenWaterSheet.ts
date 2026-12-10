import { createRequiredContext } from '@shared/state/createRequiredContext';

/** Opens Today's water sheet; the rows that open it read this instead of keeping a sheet each. */
type OpenWaterSheet = () => void;

const [WaterSheetContext, useOpenWaterSheet] =
  createRequiredContext<OpenWaterSheet>('useOpenWaterSheet', 'TodayScreen');
export { WaterSheetContext, useOpenWaterSheet };
