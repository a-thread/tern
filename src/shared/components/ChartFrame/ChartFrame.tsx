import React, { useState } from 'react';
import { View } from 'react-native';

/** Drawn at, unseen, until the real width is known. */
const UNMEASURED = 300;

/** Gives a chart the width it has, so it fills the card without stretching. */
export function ChartFrame({
  children,
}: {
  children: (width: number) => React.ReactNode;
}) {
  const [width, setWidth] = useState<number | null>(null);
  return (
    <View
      style={{ width: '100%', opacity: width === null ? 0 : 1 }}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      {children(width || UNMEASURED)}
    </View>
  );
}
