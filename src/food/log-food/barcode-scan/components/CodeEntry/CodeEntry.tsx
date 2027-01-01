import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { t } from '@shared/i18n/i18n';
import { isValidBarcode } from '@/domain/food/sources/openFoodFacts';
import { ScanButton, ScanButtonTone } from '../ScanButton/ScanButton';

export function CodeEntry({
  code,
  onChange,
  busy,
  onLookUp,
  onBack,
}: {
  code: string;
  onChange: (code: string) => void;
  busy: boolean;
  onLookUp: () => void;
  onBack: () => void;
}) {
  const s = useStyles();
  const { colors } = useTheme();
  const ready = isValidBarcode(code) && !busy;
  return (
    <>
      <TextInput
        value={code}
        onChangeText={(v) => onChange(v.replace(/\D/g, ''))}
        placeholder={t('food.barcodeScan.barcodeNumber')}
        placeholderTextColor={colors.onScannerFaint}
        keyboardType='number-pad'
        maxLength={14}
        autoFocus
        onSubmitEditing={() => ready && onLookUp()}
        style={s.input}
        accessibilityLabel={t('food.barcodeScan.barcodeNumber')}
      />
      <View style={s.row}>
        <ScanButton
          tone={ScanButtonTone.Other}
          label={t('food.barcodeScan.back')}
          onPress={onBack}
          style={s.back}
        />
        <ScanButton
          tone={ScanButtonTone.Main}
          label={t('food.barcodeScan.lookUp')}
          onPress={onLookUp}
          disabled={!ready}
          style={s.lookUp}
        />
      </View>
    </>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    input: {
      alignSelf: 'stretch',
      minHeight: 50,
      paddingHorizontal: space.md,
      borderRadius: radius.md,
      backgroundColor: colors.scannerField,
      color: colors.onScanner,
      fontFamily: font.body,
      fontSize: 16,
    },
    row: { flexDirection: 'row', gap: space.md, alignSelf: 'stretch' },
    back: { flex: 1, alignSelf: 'auto' },
    lookUp: { flex: 2, alignSelf: 'auto' },
  }),
);
