import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { FadeIn } from '@shared/components/FadeIn/FadeIn';
import { TernaryRules } from '@/domain/ternary/models/ternary';
import { FlockLooks } from '@/journey/models/flockLooks';
import { TernaryField } from '../TernaryField/TernaryField';
import { LookChoice } from '../LookChoice/LookChoice';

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
        label='Your name'
        value={name}
        onChangeText={onName}
        maxLength={TernaryRules.MAX_NAME_LENGTH}
      />
      <View style={s.label}>
        <Text style={typography.label}>Your bird · </Text>
        <FadeIn key={look}>
          <Text style={typography.label}>{FlockLooks.NAMES[look]}</Text>
        </FadeIn>
      </View>
      <Text style={s.note}>
        {taken?.size
          ? 'How you fly on the map. Greyed-out birds are already flown by friends; you can change yours later.'
          : 'How you fly on the map. If a friend already flies it, you’ll get the next free one; you can change it later.'}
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
