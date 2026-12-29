import React from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { IconBadge, Row } from '@shared/components/ui';

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

export function SectionRow({
  icon,
  color,
  tint,
  title,
  summary,
  onPress,
}: {
  icon: IconName;
  color: string;
  tint: string;
  title: string;
  summary?: string;
  onPress: () => void;
}) {
  return (
    <Row
      title={title}
      sub={summary}
      icon={
        <IconBadge bg={tint}>
          <MaterialCommunityIcons name={icon} size={17} color={color} />
        </IconBadge>
      }
      chevron
      onPress={onPress}
    />
  );
}
