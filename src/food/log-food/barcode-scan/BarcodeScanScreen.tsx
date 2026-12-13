import React, { useState } from 'react';
import {
  Linking,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { font, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import LoadingBird from '@shared/components/LoadingBird/LoadingBird';
import { useSessionAdditions } from '../hooks/useSessionAdditions';
import { describeAdditions } from '../models/sessionAdditions';
import AddedBanner from '../components/AddedBanner/AddedBanner';
import { isValidBarcode } from '../sources/openFoodFacts';
import { useBarcodeLookup } from './hooks/useBarcodeLookup';
import { ScanPhaseKind } from './models/scanPhase';
import type { LogFoodStackParamList } from '../navigation';
import { t } from '@shared/i18n/i18n';

type Props = NativeStackScreenProps<LogFoodStackParamList, 'BarcodeScan'>;

/** Falls back to manual entry when there's no nutrition. */
export default function BarcodeScanScreen({ navigation, route }: Props) {
  const s = useStyles();
  const { meal, pick } = route.params;
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const [typing, setTyping] = useState(false);
  const [code, setCode] = useState('');
  // Adding a food returns here to scan the next one; confirm it and offer Done.
  const added = useSessionAdditions();
  const addedMessage = pick ? null : describeAdditions(added);
  const { phase, lookup, scanAgain } = useBarcodeLookup((result) =>
    navigation.navigate('FoodDetail', { meal, result, pick }),
  );

  const addByHand = (found?: { barcode: string; name?: string }) =>
    navigation.navigate('ManualFoodEntry', { meal, pick, ...found });

  const granted = permission?.granted === true;

  return (
    <View style={[s.wrap, { paddingTop: insets.top }]}>
      <View style={s.nav}>
        <Pressable
          accessibilityRole='button'
          onPress={() =>
            pick ? navigation.goBack() : navigation.getParent()?.goBack()
          }
          hitSlop={8}
        >
          <Text style={s.cancel}>
            {addedMessage ? t('shared.action.done') : t('shared.action.cancel')}
          </Text>
        </Pressable>
        <Text style={s.title}>{t('food.barcodeScan.scanBarcode')}</Text>
        <View style={{ width: 44 }} />
      </View>

      <View style={s.scanner}>
        <View style={s.viewfinder}>
          {granted ? (
            <CameraView
              style={StyleSheet.absoluteFill}
              facing='back'
              barcodeScannerSettings={{
                barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'],
              }}
              onBarcodeScanned={
                phase.kind === ScanPhaseKind.Scanning
                  ? ({ data }) => lookup(data)
                  : undefined
              }
            />
          ) : null}
          <View style={[s.corner, s.tl]} />
          <View style={[s.corner, s.tr]} />
          <View style={[s.corner, s.bl]} />
          <View style={[s.corner, s.br]} />
          {phase.kind === ScanPhaseKind.Looking ? (
            <View style={s.overlay}>
              <LoadingBird
                size={48}
                color='#F2F6F7'
                label={t('food.barcodeScan.lookingUpTheBarcode')}
              />
            </View>
          ) : null}
        </View>

        {addedMessage ? <AddedBanner message={addedMessage} dark /> : null}

        {!permission ? (
          <LoadingBird
            size={44}
            color='#C9D4D9'
            style={{ alignSelf: 'center', marginTop: 22 }}
          />
        ) : !granted ? (
          <View style={s.card}>
            <Text style={s.cardTitle}>
              {t('food.barcodeScan.cameraAccessNeeded')}
            </Text>
            <Text style={s.cardBody}>
              {t('food.barcodeScan.ternOnlyUsesThe')}
            </Text>
            <Pressable
              accessibilityRole='button'
              onPress={() =>
                permission.canAskAgain
                  ? requestPermission()
                  : Linking.openSettings()
              }
              hitSlop={8}
            >
              <Text style={s.action}>
                {permission.canAskAgain
                  ? t('food.barcodeScan.allowCamera')
                  : t('food.barcodeScan.openSettings')}
              </Text>
            </Pressable>
          </View>
        ) : phase.kind === ScanPhaseKind.Miss ? (
          <View style={s.card}>
            <Text style={s.cardTitle}>
              {phase.name
                ? t('food.barcodeScan.hasNoNutritionInfo', { name: phase.name })
                : t('food.barcodeScan.weCouldntFindThat')}
            </Text>
            <Text style={s.cardBody}>
              {t('food.barcodeScan.notEveryProductIs')}
            </Text>
            <View style={s.cardActions}>
              <Pressable
                accessibilityRole='button'
                onPress={() =>
                  addByHand({ barcode: phase.barcode, name: phase.name })
                }
                hitSlop={8}
              >
                <Text style={s.action}>
                  {t('food.barcodeScan.addItYourself')}
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole='button'
                onPress={scanAgain}
                hitSlop={8}
              >
                <Text style={s.altAction}>
                  {t('food.barcodeScan.scanAgain')}
                </Text>
              </Pressable>
            </View>
          </View>
        ) : phase.kind === ScanPhaseKind.Error ? (
          <View style={s.card}>
            <Text style={s.cardTitle}>
              {t('food.barcodeScan.couldntReachOpenFood')}
            </Text>
            <Text style={s.cardBody}>
              {t('food.barcodeScan.checkYourConnectionAnd')}
            </Text>
            <Pressable
              accessibilityRole='button'
              onPress={scanAgain}
              hitSlop={8}
            >
              <Text style={s.action}>{t('food.barcodeScan.tryAgain')}</Text>
            </Pressable>
          </View>
        ) : (
          <Text style={s.hint}>{t('food.barcodeScan.pointAtTheBarcode')}</Text>
        )}

        {typing ? (
          <View style={s.typeRow}>
            <TextInput
              value={code}
              onChangeText={(v) => setCode(v.replace(/\D/g, ''))}
              placeholder={t('food.barcodeScan.barcodeNumber')}
              placeholderTextColor='#7C8B93'
              keyboardType='number-pad'
              maxLength={14}
              autoFocus
              onSubmitEditing={() => isValidBarcode(code) && lookup(code)}
              style={s.input}
              accessibilityLabel={t('food.barcodeScan.barcodeNumber')}
            />
            <Pressable
              accessibilityRole='button'
              onPress={() => lookup(code)}
              disabled={
                !isValidBarcode(code) || phase.kind === ScanPhaseKind.Looking
              }
              style={[s.go, !isValidBarcode(code) && { opacity: 0.4 }]}
            >
              <Text style={s.goText}>{t('food.barcodeScan.lookUp')}</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable
            accessibilityRole='button'
            onPress={() => setTyping(true)}
            hitSlop={8}
          >
            <Text style={s.alt}>{t('food.barcodeScan.enterCodeManually')}</Text>
          </Pressable>
        )}

        <Pressable
          accessibilityRole='button'
          onPress={() => addByHand()}
          hitSlop={8}
        >
          <Text style={s.altPlain}>{t('food.barcodeScan.orCreateAFood')}</Text>
        </Pressable>

        <Text style={s.foot}>{t('food.barcodeScan.barcodesAreLookedUp')}</Text>
      </View>
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    wrap: { flex: 1, backgroundColor: '#14181B' },
    nav: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: space.lg,
      paddingBottom: space.sm,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: 'rgba(255,255,255,0.12)',
    },
    cancel: { fontFamily: font.body, fontSize: 14, color: '#C9D4D9' },
    title: { fontFamily: font.semibold, fontSize: 15, color: '#F2F6F7' },
    scanner: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 24,
    },
    viewfinder: {
      width: 290,
      height: 190,
      borderRadius: 14,
      overflow: 'hidden',
      backgroundColor: '#0E1113',
    },
    overlay: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(14,17,19,0.55)',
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
      borderTopLeftRadius: 14,
    },
    tr: {
      top: 0,
      right: 0,
      borderLeftWidth: 0,
      borderBottomWidth: 0,
      borderTopRightRadius: 14,
    },
    bl: {
      bottom: 0,
      left: 0,
      borderRightWidth: 0,
      borderTopWidth: 0,
      borderBottomLeftRadius: 14,
    },
    br: {
      bottom: 0,
      right: 0,
      borderLeftWidth: 0,
      borderTopWidth: 0,
      borderBottomRightRadius: 14,
    },
    hint: {
      color: '#C9D4D9',
      fontFamily: font.body,
      fontSize: 12.5,
      marginTop: 22,
      textAlign: 'center',
    },
    card: {
      marginTop: 20,
      padding: space.md,
      borderRadius: 12,
      backgroundColor: 'rgba(255,255,255,0.07)',
      alignSelf: 'stretch',
      gap: 6,
    },
    cardTitle: { color: '#F2F6F7', fontFamily: font.semibold, fontSize: 14 },
    cardBody: {
      color: '#C9D4D9',
      fontFamily: font.body,
      fontSize: 12.5,
      lineHeight: 18,
    },
    cardActions: { flexDirection: 'row', gap: 22, marginTop: 4 },
    action: {
      color: colors.coral,
      fontFamily: font.semibold,
      fontSize: 13.5,
      marginTop: 4,
    },
    altAction: {
      color: '#C9D4D9',
      fontFamily: font.semibold,
      fontSize: 13.5,
      marginTop: 4,
    },
    alt: {
      color: colors.coral,
      fontFamily: font.semibold,
      fontSize: 13,
      marginTop: 16,
    },
    altPlain: {
      color: '#C9D4D9',
      fontFamily: font.body,
      fontSize: 12.5,
      marginTop: 14,
    },
    typeRow: {
      flexDirection: 'row',
      gap: 10,
      marginTop: 16,
      alignSelf: 'stretch',
    },
    input: {
      flex: 1,
      color: '#F2F6F7',
      fontFamily: font.body,
      fontSize: 15,
      paddingHorizontal: 12,
      paddingVertical: 9,
      borderRadius: 10,
      backgroundColor: 'rgba(255,255,255,0.09)',
    },
    go: {
      justifyContent: 'center',
      paddingHorizontal: 16,
      borderRadius: 10,
      backgroundColor: colors.coralFill,
    },
    goText: {
      color: colors.onAction,
      fontFamily: font.semibold,
      fontSize: 13.5,
    },
    foot: {
      color: '#7C8B93',
      fontFamily: font.body,
      fontSize: typography.small.fontSize,
      marginTop: 26,
      textAlign: 'center',
      lineHeight: 16,
    },
  }),
);
