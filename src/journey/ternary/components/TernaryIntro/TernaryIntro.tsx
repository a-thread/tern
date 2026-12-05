import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { Card, FootNote, Group, GroupLabel, Row } from '@shared/components/ui';
import { useTernaryNavigation } from '@/navigation/useAppNavigation';
import { Bullet } from '../Bullet/Bullet';
import { TernaryButton } from '../TernaryButton/TernaryButton';
import { FlockDrift } from './components/FlockDrift/FlockDrift';
import { t } from '@shared/i18n/i18n';

/** Out of a ternary: what one is and why you'd want one, then start one or join a friend's. */
export function TernaryIntro() {
  const s = useStyles();
  const navigation = useTernaryNavigation();
  return (
    <View>
      <FlockDrift />

      <GroupLabel>{t('journey.ternaryIntro.whatsATernary')}</GroupLabel>
      <Card>
        <Text style={s.pitch}>
          {t('journey.ternaryIntro.accountabilityBuddiesWithoutSharing')}
        </Text>
        <Bullet>{t('journey.ternaryIntro.carryOneSharedBird')}</Bullet>
        <Bullet>{t('journey.ternaryIntro.cheerEachOtherOn')}</Bullet>
        <Bullet>{t('journey.ternaryIntro.swapRecipesReadyTo')}</Bullet>
      </Card>
      <Group style={s.about}>
        <Row
          title={t('journey.ternaryIntro.howDoesItWork')}
          sub={t('journey.ternaryIntro.whatYouCanDo')}
          chevron
          onPress={() => navigation.navigate('AboutTernary')}
        />
      </Group>

      <View style={s.actions}>
        <TernaryButton
          label={t('journey.ternaryIntro.startATernary')}
          onPress={() => navigation.navigate('StartTernary')}
        />
        <TernaryButton
          label={t('journey.ternaryIntro.joinWithACode')}
          outline
          onPress={() => navigation.navigate('JoinTernary')}
        />
      </View>
      <FootNote>{t('journey.ternaryIntro.everyoneInATernary')}</FootNote>
    </View>
  );
}

const useStyles = themedStyles(({ typography }) =>
  StyleSheet.create({
    pitch: { ...typography.meta, lineHeight: 19 },
    about: { marginTop: space.sm },
    actions: { marginTop: space.lg },
  }),
);
