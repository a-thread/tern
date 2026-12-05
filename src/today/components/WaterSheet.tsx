import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { font, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { BottomSheet } from '@shared/components/ui';
import WaterCard from '@shared/components/WaterCard/WaterCard';
import { t } from '@shared/i18n/i18n';

/** Today's water as a sheet that slides up from the bottom: the same quick-add, custom amount and undo as the Food card. */
export default function WaterSheet({
  visible,
  onClose,
  onHidden,
}: {
  visible: boolean;
  onClose: () => void;
  onHidden: () => void;
}) {
  const s = useStyles();
  return (
    <BottomSheet visible={visible} onClose={onClose} onHidden={onHidden}>
      <View style={s.top}>
        <Pressable
          onPress={onClose}
          hitSlop={10}
          accessibilityLabel={t('shared.action.close')}
        >
          <Text style={s.close}>×</Text>
        </Pressable>
      </View>
      <WaterCard bare />
    </BottomSheet>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    top: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      marginBottom: space.sm,
    },
    close: { fontFamily: font.body, fontSize: 24, color: colors.ink3 },
  }),
);
