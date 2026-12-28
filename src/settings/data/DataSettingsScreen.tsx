import React from 'react';

import { FootNote, GroupLabel } from '@shared/components/ui';
import { useData } from '../../domain/settings/DataContext';
import { useAuth } from '../../domain/auth/AuthContext';
import { SettingsPage } from '../components/SettingsPage/SettingsPage';
import { DataSection } from './components/DataSection/DataSection';
import { PlusSection } from './components/PlusSection/PlusSection';
import { LogOutSection } from './components/LogOutSection/LogOutSection';
import { AppointmentSummary } from './components/AppointmentSummary/AppointmentSummary';
import { ConsentSection } from './components/ConsentSection/ConsentSection';
import { useHealthConsent } from '../../domain/consent/HealthConsentContext';
import { t } from '@shared/i18n/i18n';

export default function DataSettingsScreen() {
  const { available } = useData();
  // Signed in, it's reached from the profile card and holds the account too (Delete my account).
  const signedIn = Boolean(useAuth()?.session);
  const consent = useHealthConsent();
  return (
    <SettingsPage
      title={
        signedIn
          ? t('settings.dataSettings.accountAndData')
          : t('settings.dataSettings.yourData')
      }
    >
      {available ? (
        <>
          <PlusSection />
          <GroupLabel>{t('settings.dataSettings.forAnAppointment')}</GroupLabel>
          <AppointmentSummary />
          <GroupLabel>{t('settings.dataSettings.exportAndDelete')}</GroupLabel>
          <DataSection />
          {consent ? (
            <>
              <GroupLabel>
                {t('settings.dataSettings.healthDataConsent')}
              </GroupLabel>
              <ConsentSection />
            </>
          ) : null}
        </>
      ) : (
        <FootNote>{t('settings.dataSettings.sampleDataIsntStored')}</FootNote>
      )}
      <LogOutSection />
    </SettingsPage>
  );
}
