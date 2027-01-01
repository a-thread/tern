import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useCameraPermissions } from 'expo-camera';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { font, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { useSubscription } from '@/domain/subscription/SubscriptionContext';
import { useRootNavigation } from '@/navigation/useAppNavigation';
import { useSessionAdditions } from '../hooks/useSessionAdditions';
import { useAnnounceAddition } from '../hooks/useAnnounceAddition';
import { describeAdditions } from '../models/sessionAdditions';
import AddedBanner from '../components/AddedBanner/AddedBanner';
import { useBarcodeLookup } from './hooks/useBarcodeLookup';
import { ScanPhaseKind } from './models/scanPhase';
import { CodeEntry } from './components/CodeEntry/CodeEntry';
import { ScanChoices } from './components/ScanChoices/ScanChoices';
import { ScanResult } from './components/ScanResult/ScanResult';
import { ScanViewfinder } from './components/ScanViewfinder/ScanViewfinder';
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
  useAnnounceAddition(addedMessage, navigation);
  const { phase, photo, lookup, lookupPhoto, retry, scanAgain } =
    useBarcodeLookup((result) =>
      navigation.navigate('FoodDetail', { meal, result, pick }),
    );
  const focused = useIsFocused();
  const { locked } = useSubscription();
  const { height: windowHeight } = useWindowDimensions();
  const [height, setHeight] = useState(windowHeight);
  // An iOS sheet starts below the top of the window and is padded at the bottom, which the
  // keyboard avoider can't see for itself.
  const sheetTop =
    Platform.OS === 'ios'
      ? Math.max(0, windowHeight - height - insets.bottom)
      : 0;
  const root = useRootNavigation();
  const fromPhoto = () => (locked ? root.navigate('Plus') : lookupPhoto());

  const addByHand = (found?: { barcode: string; name?: string }) =>
    navigation.navigate('ManualFoodEntry', { meal, pick, ...found });

  const looking = phase.kind === ScanPhaseKind.Looking;
  const scan = (scanned: string) => {
    setTyping(false);
    lookup(scanned);
  };

  function choices() {
    if (
      phase.kind !== ScanPhaseKind.Scanning &&
      phase.kind !== ScanPhaseKind.Looking
    )
      return (
        <ScanResult
          phase={phase}
          onScanAgain={scanAgain}
          onRetry={retry}
          onChoosePhoto={fromPhoto}
          onAddByHand={addByHand}
        />
      );
    if (typing)
      return (
        <CodeEntry
          code={code}
          onChange={setCode}
          busy={looking}
          onLookUp={() => scan(code)}
          onBack={() => setTyping(false)}
        />
      );
    return (
      <ScanChoices
        busy={looking}
        onPhoto={fromPhoto}
        onType={() => setTyping(true)}
        onAddByHand={() => addByHand()}
      />
    );
  }

  return (
    <KeyboardAvoidingView
      behavior='padding'
      keyboardVerticalOffset={sheetTop}
      onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
      style={[s.wrap, { paddingTop: insets.top }]}
    >
      <View style={s.nav}>
        <Pressable
          accessibilityRole='button'
          onPress={() =>
            pick ? navigation.goBack() : navigation.getParent()?.goBack()
          }
          hitSlop={12}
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

      <ScrollView
        contentContainerStyle={s.scanner}
        keyboardShouldPersistTaps='handled'
        bounces={false}
      >
        <ScanViewfinder
          permission={permission}
          onAllow={requestPermission}
          photo={photo}
          looking={looking}
          onScanned={
            focused && !typing && phase.kind === ScanPhaseKind.Scanning
              ? scan
              : undefined
          }
        />
        {addedMessage ? <AddedBanner message={addedMessage} dark /> : null}
        {choices()}
      </ScrollView>
    </KeyboardAvoidingView>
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
    scanner: { flexGrow: 1, gap: space.md, padding: space.lg },
  }),
);
