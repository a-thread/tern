import { Platform } from 'react-native';
import { t } from '../i18n/i18n';

/** Where Tern Plus is bought and managed, as said mid-sentence: "cancel in Google Play". */
export const storeName = () =>
  Platform.OS === 'ios'
    ? t('shared.storeApp.theAppStore')
    : t('shared.storeApp.googlePlay');
