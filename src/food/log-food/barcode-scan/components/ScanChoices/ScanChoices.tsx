import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Icon, type IconName } from '@shared/components/ui/Icon';
import { t } from '@shared/i18n/i18n';
import { useSubscription } from '@/domain/subscription/SubscriptionContext';
import { ScanButton, ScanButtonTone } from '../ScanButton/ScanButton';

/** What else to do while nothing has been found yet. */
export function ScanChoices({
  busy,
  onPhoto,
  onType,
  onAddByHand,
}: {
  busy: boolean;
  onPhoto: () => void;
  onType: () => void;
  onAddByHand: () => void;
}) {
  const s = useStyles();
  const { colors } = useTheme();
  // Photos need Tern Plus.
  const { locked } = useSubscription();
  const tile = (icon: IconName, label: string, onPress: () => void) => (
    <Pressable
      accessibilityRole='button'
      accessibilityState={{ disabled: busy }}
      disabled={busy}
      onPress={onPress}
      style={[s.tile, busy && s.off]}
    >
      <Icon name={icon} size={24} color={colors.coral} />
      <Text style={s.label}>{label}</Text>
    </Pressable>
  );
  return (
    <>
      <View style={s.row}>
        {tile(
          'image-outline',
          locked
            ? t('food.barcodeScan.photoPlus')
            : t('food.barcodeScan.photo'),
          onPhoto,
        )}
        {tile('keyboard-outline', t('food.barcodeScan.typeCode'), onType)}
      </View>
      <ScanButton
        tone={ScanButtonTone.Quiet}
        label={t('food.barcodeScan.addFoodByHand')}
        onPress={onAddByHand}
      />
    </>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    row: { flexDirection: 'row', gap: space.md, alignSelf: 'stretch' },
    tile: {
      flex: 1,
      minHeight: 74,
      alignItems: 'center',
      justifyContent: 'center',
      gap: space.xs,
      borderRadius: radius.md,
      backgroundColor: colors.scannerField,
    },
    off: { opacity: 0.4 },
    label: {
      fontFamily: font.semibold,
      fontSize: 13.5,
      color: colors.onScanner,
    },
  }),
);
