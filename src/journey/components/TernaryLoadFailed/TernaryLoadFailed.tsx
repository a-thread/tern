import React, { useState } from 'react';

import { Group, Row } from '@shared/components/ui';
import { useTernary } from '@/domain/ternary/TernaryContext';
import { t } from '@shared/i18n/i18n';

/** Stands in for the ternary when it couldn't be read, so a member isn't offered a new one. */
export function TernaryLoadFailed() {
  const { reload } = useTernary();
  // Offline a retry fails at once: without this, pressing would seem to do nothing.
  const [retrying, setRetrying] = useState(false);
  const retry = async () => {
    setRetrying(true);
    await reload();
    setRetrying(false);
  };
  return (
    <Group>
      <Row
        title={t('journey.ternaryLoadFailed.couldntLoadYourTernary')}
        sub={
          retrying
            ? t('shared.loadingBird.loading')
            : t('journey.ternaryLoadFailed.tryAgain')
        }
        subLink
        onPress={retry}
      />
    </Group>
  );
}
