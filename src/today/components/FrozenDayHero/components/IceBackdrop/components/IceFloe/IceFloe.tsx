import React from 'react';
import { G, Path } from 'react-native-svg';

import { RestScenes, type ScenePose } from '@/today/models/restScene';

/** Its top is where the driftwood's is, so the tern lands on either alike. */
export function IceFloe({ float }: { float: ScenePose['driftwood'] }) {
  const { x, top } = RestScenes.DRIFTWOOD;
  return (
    <G
      testID='ice-floe'
      transform={`translate(${float.dx} ${float.dy}) rotate(${float.tilt} ${x} ${top + 5})`}
    >
      {/* Drawn around the point the tern stands on, (155, 79). */}
      <Path d='M107 80L121 74H189L205 80L196 85H116Z' fill='#F4FBFC' />
      <Path
        d='M107 80L116 85H196L205 80L199 90L183 96L161 93L142 98L122 92L111 89Z'
        fill='#A9CAD2'
      />
      <Path d='M116 85H154L142 98L122 92L111 89Z' fill='#8DB8C4' />
    </G>
  );
}
