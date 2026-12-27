import React from 'react';

import { useTheme } from '@shared/theme/useTheme';
import { Group, GroupLabel, Icon, IconBadge, Row } from '@shared/components/ui';
import { normalizeText } from '@/domain/food/models/foodQuery';
import type { SearchResult } from '@/domain/food/sources/searchResult';
import { useRootNavigation } from '@/navigation/useAppNavigation';
import { t } from '@shared/i18n/i18n';

/** For a free search that missed: the best packaged match, locked, and how many more. */
export function PackagedMatches({ matches }: { matches: SearchResult[] }) {
  const { colors } = useTheme();
  const navigation = useRootNavigation();
  const [best] = matches;
  if (!best) return null;

  const more = matches.length - 1;
  const unlock = more
    ? t('food.packagedMatches.unlockMore', { count: more })
    : t('food.packagedMatches.unlock');
  // "Hannaford Eggs" has said its brand already.
  const brand =
    best.brand &&
    !normalizeText(best.name).includes(normalizeText(best.brand)) &&
    best.brand;

  return (
    <>
      <GroupLabel>{t('food.packagedMatches.found')}</GroupLabel>
      <Group>
        <Row
          title={best.name}
          sub={[brand, unlock].filter(Boolean).join(' · ')}
          subLink
          icon={
            <IconBadge bg={colors.coralTint}>
              <Icon name='lock-outline' size={17} color={colors.coral} />
            </IconBadge>
          }
          chevron
          onPress={() => navigation.navigate('Plus')}
        />
      </Group>
    </>
  );
}
