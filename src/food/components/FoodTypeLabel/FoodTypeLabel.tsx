import React, { useState } from 'react';

import { GroupLabel, InfoDot } from '@shared/components/ui';
import { NovaInfoSheet } from '@shared/components/NovaInfoSheet/NovaInfoSheet';
import { t } from '@shared/i18n/i18n';

export function FoodTypeLabel() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <GroupLabel
        accessory={
          <InfoDot
            label={t('food.foodTypeLabel.aboutProcessingLevels')}
            onPress={() => setOpen(true)}
          />
        }
      >
        {t('food.foodTypeLabel.foodType')}
      </GroupLabel>
      <NovaInfoSheet
        visible={open}
        onClose={() => setOpen(false)}
        footnote={t('food.foodTypeLabel.aSuggestedTypeComes')}
      />
    </>
  );
}
