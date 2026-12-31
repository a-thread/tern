import React from 'react';
import { Icon } from '@shared/components/ui';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import type { RootStackParamList } from '../../navigation/types';
import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';

type Props = NativeStackScreenProps<RootStackParamList, 'RestDay'>;

export default function RestDayScreen({ navigation, route }: Props) {
  const { colors } = useTheme();
  const s = useStyles();
  const { dayName, steps, waypoints } = route.params;

  return (
    <Pressable
      style={s.overlay}
      onPress={() => navigation.goBack()}
      accessible={false}
    >
      <Pressable style={s.card} onPress={() => {}} accessible={false}>
        <Pressable
          accessibilityRole='button'
          style={s.close}
          onPress={() => navigation.goBack()}
          hitSlop={10}
          accessibilityLabel={t('shared.action.close')}
        >
          <Text style={s.closeText}>✕</Text>
        </Pressable>

        <View style={s.head}>
          <View style={s.iconBadge}>
            <Icon name='weather-sunset' size={19} color={colors.driftwood} />
          </View>
          <View>
            <Text style={s.title} accessibilityRole='header'>
              {t('today.restDay.restDay')}
            </Text>
            <Text style={s.sub}>
              {t('today.restDay.stepsWaypoints', {
                steps: formatNumber(steps),
                waypoints,
              })}
            </Text>
          </View>
        </View>

        <Text style={s.body}>{t('today.restDay.ternsSpendHoursResting')}</Text>

        <Text style={s.dayName}>{dayName}</Text>
      </Pressable>
    </Pressable>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: colors.restBackdrop,
      alignItems: 'center',
      justifyContent: 'center',
      padding: space.xl,
    },
    card: {
      width: '100%',
      maxWidth: 320,
      backgroundColor: colors.driftwoodTint,
      borderRadius: radius.xl,
      padding: space.lg,
    },
    close: { position: 'absolute', top: 10, right: 12, padding: space.xs },
    closeText: { color: colors.driftwood, fontSize: 14, opacity: 0.6 },
    head: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginBottom: space.md,
    },
    iconBadge: {
      width: 36,
      height: 36,
      borderRadius: radius.md,
      backgroundColor: colors.card,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: typography.heading,
    sub: {
      fontFamily: font.body,
      fontSize: 12,
      color: colors.ink2,
      marginTop: 1,
    },
    body: {
      fontFamily: font.body,
      fontSize: 13,
      color: colors.ink,
      lineHeight: 20,
    },
    dayName: {
      ...typography.small,
      color: colors.driftwood,
      marginTop: space.md,
      opacity: 0.7,
    },
  }),
);
