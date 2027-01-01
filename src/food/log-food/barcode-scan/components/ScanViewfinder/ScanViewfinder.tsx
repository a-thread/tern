import React from 'react';
import { Image, Linking, StyleSheet, Text, View } from 'react-native';
import { CameraView, type PermissionResponse } from 'expo-camera';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import LoadingBird from '@shared/components/LoadingBird/LoadingBird';
import { t } from '@shared/i18n/i18n';
import { BarcodeFormats } from '../../models/barcodeFormats';
import { ScanButton, ScanButtonTone } from '../ScanButton/ScanButton';

/** The camera, or the photo being looked up in its place. */
export function ScanViewfinder({
  permission,
  onAllow,
  photo,
  looking,
  onScanned,
}: {
  /** Null while the phone is still answering. */
  permission: PermissionResponse | null;
  onAllow: () => void;
  photo?: string;
  looking: boolean;
  /** Absent while a barcode shouldn't be read. */
  onScanned?: (code: string) => void;
}) {
  const s = useStyles();
  const { colors } = useTheme();

  function cameraOff() {
    if (!permission)
      return <LoadingBird size={44} color={colors.onScannerSoft} />;
    return (
      <View style={s.off}>
        <Text style={s.offTitle}>
          {t('food.barcodeScan.cameraAccessNeeded')}
        </Text>
        <Text style={s.offBody}>{t('food.barcodeScan.ternOnlyUsesThe')}</Text>
        <ScanButton
          tone={ScanButtonTone.Main}
          label={
            permission.canAskAgain
              ? t('food.barcodeScan.allowCamera')
              : t('food.barcodeScan.openSettings')
          }
          onPress={() =>
            permission.canAskAgain ? onAllow() : Linking.openSettings()
          }
        />
      </View>
    );
  }

  return (
    <View style={s.viewfinder}>
      {permission?.granted ? (
        <CameraView
          style={StyleSheet.absoluteFill}
          facing='back'
          barcodeScannerSettings={{ barcodeTypes: BarcodeFormats.RETAIL }}
          onBarcodeScanned={
            onScanned ? ({ data }) => onScanned(data) : undefined
          }
        />
      ) : null}
      {!permission?.granted && !photo ? cameraOff() : null}
      {photo ? (
        <Image
          source={{ uri: photo }}
          resizeMode='contain'
          style={s.photo}
          accessibilityLabel={t('food.barcodeScan.chosenPhoto')}
        />
      ) : null}
      {permission?.granted && onScanned && !photo ? (
        <Text style={s.hint}>{t('food.barcodeScan.pointAtTheBarcode')}</Text>
      ) : null}
      <View style={[s.corner, s.tl]} />
      <View style={[s.corner, s.tr]} />
      <View style={[s.corner, s.bl]} />
      <View style={[s.corner, s.br]} />
      {looking ? (
        <View style={s.overlay}>
          <LoadingBird
            size={48}
            color={colors.onScanner}
            label={t('food.barcodeScan.lookingUpTheBarcode')}
          />
        </View>
      ) : null}
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    viewfinder: {
      // Grows into the spare room, and past it for a camera-off card in large text.
      flexGrow: 1,
      minHeight: 150,
      alignSelf: 'stretch',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radius.lg,
      overflow: 'hidden',
      backgroundColor: colors.scannerView,
    },
    off: {
      alignSelf: 'stretch',
      alignItems: 'center',
      gap: space.sm,
      padding: space.lg,
    },
    offTitle: {
      fontFamily: font.semibold,
      fontSize: 15,
      color: colors.onScanner,
    },
    offBody: {
      ...typography.meta,
      color: colors.onScannerSoft,
      textAlign: 'center',
    },
    photo: {
      ...StyleSheet.absoluteFill,
      width: '100%',
      height: '100%',
      // Covers the live camera behind a photo that doesn't fill the frame.
      backgroundColor: colors.scannerView,
    },
    hint: {
      ...typography.meta,
      position: 'absolute',
      bottom: space.md,
      paddingHorizontal: space.md,
      paddingVertical: space.xs,
      borderRadius: radius.md,
      overflow: 'hidden',
      color: colors.onScanner,
      backgroundColor: colors.scannerShade,
    },
    overlay: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.scannerShade,
    },
    corner: {
      position: 'absolute',
      width: 26,
      height: 26,
      borderColor: colors.coral,
      borderWidth: 3,
    },
    tl: {
      top: 0,
      left: 0,
      borderRightWidth: 0,
      borderBottomWidth: 0,
      borderTopLeftRadius: radius.lg,
    },
    tr: {
      top: 0,
      right: 0,
      borderLeftWidth: 0,
      borderBottomWidth: 0,
      borderTopRightRadius: radius.lg,
    },
    bl: {
      bottom: 0,
      left: 0,
      borderRightWidth: 0,
      borderTopWidth: 0,
      borderBottomLeftRadius: radius.lg,
    },
    br: {
      bottom: 0,
      right: 0,
      borderLeftWidth: 0,
      borderTopWidth: 0,
      borderBottomRightRadius: radius.lg,
    },
  }),
);
