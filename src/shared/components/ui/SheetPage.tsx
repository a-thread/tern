import React, { useEffect, useState } from 'react';
import { Keyboard, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { font, space } from '../../theme';
import { themedStyles, useTheme } from '../../theme/useTheme';
import { t } from '../../i18n/i18n';
import { SheetNav } from './SheetChrome';
import { BigButton } from './BigButton';

/**
 * A logging sheet: Cancel, the title and Save along the top, an optional heading, the body
 * scrolling, and Save again as a big button pinned to the bottom, hidden while typing.
 */
export function SheetPage({
  title,
  onCancel,
  save,
  heading,
  subheading,
  children,
}: {
  title: string;
  onCancel: () => void;
  save: { onPress: () => void; disabled?: boolean; label?: string };
  /** A large line at the top of the body: the sheet's question ("How did you sleep?"). */
  heading?: string;
  /** Under the heading, usually the day ("Today"). */
  subheading?: string;
  children: React.ReactNode;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  const insets = useSafeAreaInsets();
  const label = save.label ?? t('shared.action.save');
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const shown = Keyboard.addListener('keyboardDidShow', () =>
      setTyping(true),
    );
    const hidden = Keyboard.addListener('keyboardDidHide', () =>
      setTyping(false),
    );
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);
  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <SheetNav
        title={title}
        leftLabel={t('shared.action.cancel')}
        onLeftPress={onCancel}
        rightLabel={label}
        onRightPress={save.onPress}
        rightDisabled={save.disabled}
        rightHidden={!typing}
      />
      <ScrollView
        keyboardShouldPersistTaps='handled'
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={s.body}
      >
        {heading ? (
          <View style={s.head}>
            <Text style={s.heading}>{heading}</Text>
            {subheading ? <Text style={s.sub}>{subheading}</Text> : null}
          </View>
        ) : null}
        {children}
      </ScrollView>
      {typing ? null : (
        <View
          style={[
            s.footer,
            { paddingBottom: Math.max(insets.bottom, space.md) },
          ]}
        >
          <BigButton
            label={label}
            onPress={save.onPress}
            disabled={save.disabled}
          />
        </View>
      )}
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    body: { paddingHorizontal: space.lg, paddingBottom: 40 },
    head: { paddingVertical: space.md },
    heading: {
      fontFamily: font.display,
      fontSize: 24,
      color: colors.ink,
      letterSpacing: -0.2,
    },
    sub: { ...typography.meta, marginTop: 4 },
    footer: {
      paddingHorizontal: space.lg,
      paddingTop: space.sm,
      backgroundColor: colors.paper,
    },
  }),
);
