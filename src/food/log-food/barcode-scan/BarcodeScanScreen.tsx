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
import { useIsFocused } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { font, space, radius } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import LoadingBird from '@shared/components/LoadingBird/LoadingBird';
import { Icon } from '@shared/components/ui';
import { useSubscription } from '@/domain/subscription/SubscriptionContext';
import { useRootNavigation } from '@/navigation/useAppNavigation';
import { useSessionAdditions } from '../hooks/useSessionAdditions';
import { useAnnounceAddition } from '../hooks/useAnnounceAddition';
import { describeAdditions } from '../models/sessionAdditions';
import AddedBanner from '../components/AddedBanner/AddedBanner';
import { isValidBarcode } from '@/domain/food/sources/openFoodFacts';
import { useBarcodeLookup } from './hooks/useBarcodeLookup';
import { ScanPhaseKind } from './models/scanPhase';
import { BarcodeFormats } from './models/barcodeFormats';
import type { LogFoodStackParamList } from '../navigation';
import { t } from '@shared/i18n/i18n';

type Props = NativeStackScreenProps<LogFoodStackParamList, 'BarcodeScan'>;

/** Falls back to manual entry when there's no nutrition. */
export default function BarcodeScanScreen({ navigation, route }: Props) {
  const s = useStyles();
  const { colors } = useTheme();
  const { meal, pick } = route.params;
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const [typing, setTyping] = useState(false);
  const [code, setCode] = useState('');
  // Adding a food returns here to scan the next one; confirm it and offer Done.
  const added = useSessionAdditions();
  const addedMessage = pick ? null : describeAdditions(added);
  useAnnounceAddition(addedMessage, navigation);
  const { phase, lookup, lookupPhoto, scanAgain } = useBarcodeLookup((result) =>
    navigation.navigate('FoodDetail', { meal, result, pick }),
  );
  const focused = useIsFocused();
  const { locked } = useSubscription();
  const root = useRootNavigation();
  const fromPhoto = () => (locked ? root.navigate('Plus') : lookupPhoto());

  const addByHand = (found?: { barcode: string; name?: string }) =>
    navigation.navigate('ManualFoodEntry', { meal, pick, ...found });

  const granted = permission?.granted === true;

  function scanBody() {
    if (phase.kind === ScanPhaseKind.Miss)
      return (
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
              <Text style={s.altAction}>{t('food.barcodeScan.scanAgain')}</Text>
            </Pressable>
          </View>
        </View>
      );
    if (phase.kind === ScanPhaseKind.Error)
      return (
        <View style={s.card}>
          <Text style={s.cardTitle}>
            {t('food.barcodeScan.couldntReachOpenFood')}
          </Text>
          <Text style={s.cardBody}>
            {t('food.barcodeScan.checkYourConnectionAnd')}
          </Text>
          <Pressable accessibilityRole='button' onPress={scanAgain} hitSlop={8}>
            <Text style={s.action}>{t('food.barcodeScan.tryAgain')}</Text>
          </Pressable>
        </View>
      );
    if (
      phase.kind === ScanPhaseKind.NoBarcodeInPhoto ||
      phase.kind === ScanPhaseKind.PhotoUnreadable
    )
      return (
        <View style={s.card}>
          <Text style={s.cardTitle}>
            {phase.kind === ScanPhaseKind.PhotoUnreadable
              ? t('food.barcodeScan.couldntReadPhoto')
              : t('food.barcodeScan.noBarcodeInPhoto')}
          </Text>
          <View style={s.cardActions}>
            <Pressable
              accessibilityRole='button'
              onPress={fromPhoto}
              hitSlop={8}
            >
              <Text style={s.action}>
                {t('food.barcodeScan.chooseAnother')}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole='button'
              onPress={scanAgain}
              hitSlop={8}
            >
              <Text style={s.altAction}>{t('food.barcodeScan.scanAgain')}</Text>
            </Pressable>
          </View>
        </View>
      );
    if (!permission)
      return (
        <LoadingBird
          size={44}
          color={colors.onScannerSoft}
          style={{ alignSelf: 'center', marginTop: space.xl }}
        />
      );
    if (!granted)
      return (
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
      );
    return (
      <Text style={s.hint}>{t('food.barcodeScan.pointAtTheBarcode')}</Text>
    );
  }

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
        <Text style={s.title} accessibilityRole='header'>
          {t('food.barcodeScan.scanBarcode')}
        </Text>
        <View style={{ width: 44 }} />
      </View>

      <View style={s.scanner}>
        <View style={s.viewfinder}>
          {granted ? (
            <CameraView
              style={StyleSheet.absoluteFill}
              facing='back'
              barcodeScannerSettings={{ barcodeTypes: BarcodeFormats.RETAIL }}
              onBarcodeScanned={
                focused && phase.kind === ScanPhaseKind.Scanning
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
                color={colors.onScanner}
                label={t('food.barcodeScan.lookingUpTheBarcode')}
              />
            </View>
          ) : null}
        </View>

        {addedMessage ? <AddedBanner message={addedMessage} dark /> : null}

        {scanBody()}

        {typing ? (
          <View style={s.typeRow}>
            <TextInput
              value={code}
              onChangeText={(v) => setCode(v.replace(/\D/g, ''))}
              placeholder={t('food.barcodeScan.barcodeNumber')}
              placeholderTextColor={colors.onScannerFaint}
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
          onPress={fromPhoto}
          disabled={phase.kind === ScanPhaseKind.Looking}
          style={s.photo}
          hitSlop={8}
        >
          {locked ? (
            <Icon
              name='lock-outline'
              size={15}
              color={colors.coral}
              accessibilityLabel={t('food.barcodeScan.needsPlus')}
            />
          ) : null}
          <Text style={s.photoText}>
            {t('food.barcodeScan.scanFromAPhoto')}
          </Text>
        </Pressable>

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
    wrap: { flex: 1, backgroundColor: colors.scanner },
    nav: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: space.lg,
      paddingBottom: space.sm,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.scannerRule,
    },
    cancel: {
      fontFamily: font.body,
      fontSize: 14,
      color: colors.onScannerSoft,
    },
    title: { ...typography.heading, color: colors.onScanner },
    scanner: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 24,
    },
    viewfinder: {
      width: 290,
      height: 190,
      borderRadius: radius.lg,
      overflow: 'hidden',
      backgroundColor: colors.scannerView,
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
    hint: {
      ...typography.meta,
      color: colors.onScannerSoft,
      marginTop: space.xl,
      textAlign: 'center',
    },
    card: {
      marginTop: 20,
      padding: space.md,
      borderRadius: radius.md,
      backgroundColor: colors.scannerCard,
      alignSelf: 'stretch',
      gap: 6,
    },
    cardTitle: {
      color: colors.onScanner,
      fontFamily: font.semibold,
      fontSize: 14,
    },
    cardBody: {
      ...typography.meta,
      color: colors.onScannerSoft,
      lineHeight: 18,
    },
    cardActions: { flexDirection: 'row', gap: space.xl, marginTop: space.xs },
    action: {
      color: colors.coral,
      fontFamily: font.semibold,
      fontSize: 13.5,
      marginTop: space.xs,
    },
    altAction: {
      color: colors.onScannerSoft,
      fontFamily: font.semibold,
      fontSize: 13.5,
      marginTop: space.xs,
    },
    alt: {
      color: colors.coral,
      fontFamily: font.semibold,
      fontSize: 13,
      marginTop: space.lg,
    },
    photo: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.xs,
      marginTop: 14,
    },
    photoText: {
      color: colors.coral,
      fontFamily: font.semibold,
      fontSize: 13,
    },
    altPlain: {
      ...typography.meta,
      color: colors.onScannerSoft,
      marginTop: 14,
    },
    typeRow: {
      flexDirection: 'row',
      gap: 10,
      marginTop: space.lg,
      alignSelf: 'stretch',
    },
    input: {
      flex: 1,
      color: colors.onScanner,
      fontFamily: font.body,
      fontSize: 15,
      paddingHorizontal: space.md,
      paddingVertical: 9,
      borderRadius: 10,
      backgroundColor: colors.scannerField,
    },
    go: {
      justifyContent: 'center',
      paddingHorizontal: space.lg,
      borderRadius: 10,
      backgroundColor: colors.coralFill,
    },
    goText: {
      color: colors.onAction,
      fontFamily: font.semibold,
      fontSize: 13.5,
    },
    foot: {
      color: colors.onScannerFaint,
      fontFamily: font.body,
      fontSize: typography.small.fontSize,
      marginTop: 26,
      textAlign: 'center',
      lineHeight: 16,
    },
  }),
);
