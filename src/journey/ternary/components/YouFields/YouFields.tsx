import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { FadeIn } from '@shared/components/FadeIn/FadeIn';
import { TernaryRules } from '@/domain/ternary/models/ternary';
import { FlockLooks } from '@/journey/models/flockLooks';
import { TernaryField } from '../TernaryField/TernaryField';
import { LookChoice } from '../LookChoice/LookChoice';
import { t } from '@shared/i18n/i18n';

/** Your name in the ternary and the bird you fly as, the same on Start and Join. */
export function YouFields({
  name,
  onName,
  look,
  onLook,
  taken,
}: {
  name: string;
  onName: (name: string) => void;
  look: number;
  onLook: (look: number) => void;
  /** Birds friends already fly, greyed out; known on Join once the code is in. */
  taken?: ReadonlySet<number>;
}) {
  const { typography } = useTheme();
  const s = useStyles();
  return (
    <View>
      <TernaryField
        label={t('journey.youFields.yourName')}
        value={name}
        onChangeText={onName}
        maxLength={TernaryRules.MAX_NAME_LENGTH}
      />
      <View style={s.label}>
        <Text style={typography.label}>{t('journey.youFields.yourBird')}</Text>
        <FadeIn key={look}>
          <Text style={typography.label}>{FlockLooks.NAMES[look]}</Text>
        </FadeIn>
      </View>
      <Text style={s.note}>
        {taken?.size
          ? t('journey.youFields.howYouFlyOn')
          : t('journey.youFields.howYouFlyOn2')}
      </Text>
      <LookChoice value={look} onChange={onLook} taken={taken} />
    </View>
  );
}

const useStyles = themedStyles(({ typography }) =>
  StyleSheet.create({
    label: { flexDirection: 'row', marginBottom: space.xs },
    note: { ...typography.caption, lineHeight: 16, marginBottom: space.sm },
  }),
);
