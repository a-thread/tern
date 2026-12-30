import React from 'react';
import { View } from 'react-native';

/** What's shown is about to be replaced. */
export function Faded({
  on,
  children,
}: {
  on: boolean;
  children: React.ReactNode;
}) {
  return <View style={{ opacity: on ? 0.4 : 1 }}>{children}</View>;
}
