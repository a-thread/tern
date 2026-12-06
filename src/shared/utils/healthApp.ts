import { Platform } from 'react-native';
import { t } from '../i18n/i18n';

/** The phone's own health store: Apple Health on iPhone, Health Connect on Android. */
export const healthAppName = () =>
  Platform.OS === 'ios'
    ? t('shared.healthApp.apple')
    : t('shared.healthApp.google');

/** Where someone goes to take Tern's access away again. */
export const healthAccessPath = () =>
  Platform.OS === 'ios'
    ? t('shared.healthApp.settingsHealthDataAccess')
    : t('shared.healthApp.google');
