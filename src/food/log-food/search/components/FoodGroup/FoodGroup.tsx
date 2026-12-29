import React from 'react';

import { Group, GroupLabel } from '@shared/components/ui';
import type { SearchResult } from '@/domain/food/sources/searchResult';
import { FoodResultRow } from './components/FoodResultRow/FoodResultRow';
import type { FoodSource } from '@/domain/food/models/foodSource';

export function FoodGroup({
  label,
  foods,
  onPick,
}: {
  label: string;
  foods: (SearchResult & { from?: FoodSource })[];
  onPick: (r: SearchResult) => void;
}) {
  return (
    <>
      <GroupLabel>{label}</GroupLabel>
      <Group>
        {foods.map((r) => (
          <FoodResultRow
            key={r.id}
            result={r}
            from={r.from}
            onPress={() => onPick(r)}
          />
        ))}
      </Group>
    </>
  );
}
