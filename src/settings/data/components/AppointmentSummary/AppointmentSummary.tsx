import React, { useState } from 'react';
import { Share } from 'react-native';

import { FootNote, Group, Row } from '@shared/components/ui';
import { useToast } from '@shared/state/ToastContext';
import { confirm } from '@shared/utils/confirm';
import { dayKey } from '@shared/utils/date';
import { useData } from '@/domain/settings/DataContext';
import { useSettings } from '@/domain/settings/SettingsContext';
import {
  appointmentSummary,
  SummarySpan,
} from '../../models/appointmentSummary';
import { t } from '@shared/i18n/i18n';

/** Free, like every safeguard: nobody pays to show their care team their log. */
export function AppointmentSummary() {
  const data = useData();
  const { settings } = useSettings();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const share = async (span: SummarySpan) => {
    setBusy(true);
    try {
      const text = appointmentSummary(
        await data.exportAll(),
        {
          trackFood: settings.trackFood,
          trackCalories: settings.trackCalories,
          showCalories: settings.showCalories,
          trackWeight: settings.trackWeight,
          trackMood: settings.trackMood,
          trackDigestion: settings.trackDigestion,
          trackMovement: settings.trackMovement,
          units: settings.units,
        },
        span,
        dayKey(),
      );
      await Share.share({
        title: t('settings.appointmentSummary.ternSummary'),
        message: text,
      });
    } catch (e) {
      console.warn('Could not share a summary', e);
      toast.show(t('settings.appointmentSummary.couldntMakeTheSummary'));
    } finally {
      setBusy(false);
    }
  };

  const choose = () => {
    if (busy) return;
    confirm({
      title: t('settings.appointmentSummary.shareASummary'),
      message: t('settings.appointmentSummary.aPlainSummaryOf'),
      action: t('settings.appointmentSummary.last4Weeks'),
      destructive: false,
      cancel: t('shared.action.notNow'),
      also: {
        text: t('settings.appointmentSummary.last2Weeks'),
        onPress: () => share(SummarySpan.TwoWeeks),
      },
      onConfirm: () => share(SummarySpan.FourWeeks),
    });
  };

  return (
    <>
      <Group>
        <Row
          title={t('settings.appointmentSummary.shareASummary')}
          sub={t('settings.appointmentSummary.forADietitianTherapist')}
          chevron
          onPress={choose}
        />
      </Group>
      <FootNote>{t('settings.appointmentSummary.madeOnThisPhone')}</FootNote>
    </>
  );
}
