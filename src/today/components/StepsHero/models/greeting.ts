import { t } from '@shared/i18n/i18n';

export function greetingFor(now: Date = new Date()): string {
  const h = now.getHours();
  if (h < 5) return t('today.greeting.hello');
  if (h < 12) return t('today.greeting.morning');
  if (h < 17) return t('today.greeting.afternoon');
  return t('today.greeting.evening');
}
