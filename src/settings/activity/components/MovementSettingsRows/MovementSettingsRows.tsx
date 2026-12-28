import React from 'react';

import { Divider, Row, Stepper, ToggleRow } from '@shared/components/ui';
import { useToast } from '@shared/state/ToastContext';
import { healthAppName } from '@shared/utils/healthApp';
import { useSettings } from '@/domain/settings/SettingsContext';
import { useMovement } from '@/domain/movement/MovementContext';
import { stepMovementGoal } from '@/domain/settings/models/movementGoal';
import { t } from '@shared/i18n/i18n';

/** Whether movement is tracked, and how many minutes make a goal day. */
export function MovementSettingsRows() {
  const { settings, updateSettings } = useSettings();
  const movement = useMovement();
  const toast = useToast();
  /** Turning movement on also asks to read workouts, when they count as movement. */
  const toggle = async (v: boolean) => {
    updateSettings({ trackMovement: v });
    if (!v || !settings.healthData.readWorkouts || !movement.workoutsAvailable)
      return;
    if (!(await movement.connectWorkouts())) {
      toast.show(
        t('settings.movementSettingsRows.allowTernToRead', {
          healthAppName: healthAppName(),
        }),
      );
    }
  };
  const step = (dir: 1 | -1) =>
    updateSettings({
      movementGoalMinutes: stepMovementGoal(settings.movementGoalMinutes, dir),
    });
  return (
    <>
      <ToggleRow
        title={t('settings.movementSettingsRows.trackMovement')}
        sub={t('settings.movementSettingsRows.swimsRidesLiftingClasses')}
        on={settings.trackMovement}
        onToggle={toggle}
      />
      {settings.trackMovement ? (
        <>
          <Divider />
          <Row
            title={t('settings.movementSettingsRows.countsAsAGoal')}
            sub={t('settings.movementSettingsRows.minutesOfMovementMakes', {
              movementGoalMinutes: settings.movementGoalMinutes,
            })}
            right={
              <Stepper
                value={settings.movementGoalMinutes}
                valueMinWidth={36}
                decrementLabel={t('settings.movementSettingsRows.fewerMinutes')}
                incrementLabel={t('settings.movementSettingsRows.moreMinutes')}
                onDecrement={() => step(-1)}
                onIncrement={() => step(1)}
              />
            }
          />
        </>
      ) : null}
    </>
  );
}
