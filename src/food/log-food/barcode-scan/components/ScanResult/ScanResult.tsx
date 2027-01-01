import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { font, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { t } from '@shared/i18n/i18n';
import { ScanPhaseKind, type ScanPhase } from '../../models/scanPhase';
import { ScanButton, ScanButtonTone } from '../ScanButton/ScanButton';

export type ScanResultPhase = Exclude<
  ScanPhase,
  { kind: ScanPhaseKind.Scanning } | { kind: ScanPhaseKind.Looking }
>;

type Choice = { label: string; onPress: () => void };

/** A lookup that didn't find a food: what happened, and two ways on, always in the same places. */
export function ScanResult({
  phase,
  onScanAgain,
  onRetry,
  onChoosePhoto,
  onAddByHand,
}: {
  phase: ScanResultPhase;
  onScanAgain: () => void;
  onRetry: () => void;
  onChoosePhoto: () => void;
  onAddByHand: (found?: { barcode: string; name?: string }) => void;
}) {
  const s = useStyles();

  function content(): {
    title: string;
    body?: string;
    main: Choice;
    other: Choice;
  } {
    switch (phase.kind) {
      case ScanPhaseKind.Miss:
        return {
          title: phase.name
            ? t('food.barcodeScan.hasNoNutritionInfo', { name: phase.name })
            : t('food.barcodeScan.notInOpenFoodFacts'),
          main: {
            label: t('food.barcodeScan.addItYourself'),
            onPress: () =>
              onAddByHand({ barcode: phase.barcode, name: phase.name }),
          },
          other: {
            label: t('food.barcodeScan.scanAgain'),
            onPress: onScanAgain,
          },
        };
      case ScanPhaseKind.Error:
        return {
          title: t('food.barcodeScan.couldntReachOpenFood'),
          body: t('food.barcodeScan.checkYourConnectionAnd'),
          main: {
            label: t('food.barcodeScan.tryAgain'),
            onPress: onRetry,
          },
          other: {
            label: t('food.barcodeScan.addFoodByHand'),
            onPress: () => onAddByHand({ barcode: phase.barcode }),
          },
        };
      case ScanPhaseKind.NoBarcodeInPhoto:
      case ScanPhaseKind.PhotoUnreadable:
        return {
          title:
            phase.kind === ScanPhaseKind.PhotoUnreadable
              ? t('food.barcodeScan.couldntReadPhoto')
              : t('food.barcodeScan.noBarcodeInPhoto'),
          main: {
            label: t('food.barcodeScan.chooseAnother'),
            onPress: onChoosePhoto,
          },
          other: {
            label: t('food.barcodeScan.useCamera'),
            onPress: onScanAgain,
          },
        };
    }
  }

  const { title, body, main, other } = content();
  return (
    <>
      <View style={s.message} accessibilityLiveRegion='polite'>
        <Text style={s.title}>{title}</Text>
        {body ? <Text style={s.body}>{body}</Text> : null}
      </View>
      <ScanButton tone={ScanButtonTone.Main} {...main} />
      <ScanButton tone={ScanButtonTone.Other} {...other} />
    </>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    message: { gap: space.xs, alignSelf: 'stretch' },
    title: {
      fontFamily: font.semibold,
      fontSize: 15,
      color: colors.onScanner,
      textAlign: 'center',
    },
    body: {
      ...typography.meta,
      color: colors.onScannerSoft,
      textAlign: 'center',
    },
  }),
);
