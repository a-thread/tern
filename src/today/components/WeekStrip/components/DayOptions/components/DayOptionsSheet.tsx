import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  BottomSheet,
  Group,
  Icon,
  IconBadge,
  Row,
} from '@shared/components/ui';
import { font, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { t } from '@shared/i18n/i18n';
import { RestOption } from '@/today/components/WeekStrip/utils/dayOptions';

/** Rest day or unwell day: what each does, and the one thing they share. */
export function DayOptionsSheet({
  visible,
  onClose,
  rest,
  restLeft,
  onRest,
  onUnwell,
}: {
  visible: boolean;
  onClose: () => void;
  rest: RestOption;
  restLeft: number;
  onRest: () => void;
  onUnwell: () => void;
}) {
  const s = useStyles();
  const { colors } = useTheme();
  const spent = rest === RestOption.Used;

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View style={s.top}>
        <Text style={s.title}>{t('today.dayOptions.today')}</Text>
        <Pressable
          onPress={onClose}
          hitSlop={10}
          accessibilityRole='button'
          accessibilityLabel={t('shared.action.close')}
        >
          <Text style={s.close}>×</Text>
        </Pressable>
      </View>
      <Group>
        {rest !== RestOption.Hidden ? (
          <View style={spent ? s.spent : undefined}>
            <Row
              title={t('today.restDayHero.restDay')}
              sub={
                spent
                  ? t('today.weekStrip.thisWeeksRestDays')
                  : t('today.dayOptions.restLeft', { count: restLeft })
              }
              icon={
                <IconBadge bg={colors.driftwoodTint}>
                  <Icon
                    name='weather-sunset'
                    size={16}
                    color={colors.driftwood}
                  />
                </IconBadge>
              }
              onPress={spent ? undefined : onRest}
            />
          </View>
        ) : null}
        <Row
          title={t('today.unwellDayHero.unwell')}
          sub={t('today.dayOptions.unwellSub')}
          icon={
            <IconBadge bg={colors.violetTint}>
              <Icon name='weather-night' size={16} color={colors.violet} />
            </IconBadge>
          }
          onPress={onUnwell}
        />
      </Group>
      <Text style={s.note}>{t('today.dayOptions.remindersNote')}</Text>
    </BottomSheet>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    top: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: space.sm,
    },
    title: typography.heading,
    close: { fontFamily: font.body, fontSize: 24, color: colors.ink3 },
    spent: { opacity: 0.55 },
    note: {
      fontFamily: font.body,
      fontSize: 12,
      lineHeight: 17,
      color: colors.ink3,
      marginTop: space.md,
    },
  }),
);
