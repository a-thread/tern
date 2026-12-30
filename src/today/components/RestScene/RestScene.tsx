import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  useWindowDimensions,
  type HostInstance,
} from 'react-native';

import { radius, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { useScenePose } from './hooks/useScenePose';
import { SceneBackdrop } from './components/SceneBackdrop/SceneBackdrop';
import { SpriteBird } from './components/SpriteBird/SpriteBird';
import {
  RestCaption,
  type NoteLink,
} from './components/RestCaption/RestCaption';
import type { IconName } from '@shared/components/ui/Icon';
import type { ScenePose } from '../../models/restScene';
import { SceneCanvas } from './models/sceneCanvas';

interface RestSceneProps {
  /** Where the waypoint feathers start from when resting earns its waypoints. */
  heroRef?: React.RefObject<HostInstance | null>;
  /** True when the rest day has just been taken: the tern flies in and lands. */
  entrance: boolean;
  /** True once the rest day is undone: the tern takes off, then `onLeft` is called. */
  leaving: boolean;
  onLeft: () => void;
  /** Called when the tern's feet touch the log after flying in (or at once if it never flew). */
  onTouchdown?: () => void;
  /** Everything behind the tern; the driftwood at dusk unless given. */
  Backdrop?: React.ComponentType<{ pose: ScenePose; scenery?: number }>;
  /** Flying between the backdrop and the tern. */
  sky?: React.ReactNode;
  /** 0 is the rest day's dusk, 1 an unwell day's night; see `SceneBackdrop`. */
  scenery?: number;
  icon?: IconName;
  title: string;
  line: string;
  detail: string;
  note?: string;
  /** A link after the note, to where what it says can be changed. */
  noteLink?: NoteLink;
  /** Under the caption, for links that act on the day. */
  footer?: React.ReactNode;
}

export function RestScene({
  heroRef,
  entrance,
  leaving,
  onLeft,
  onTouchdown,
  Backdrop = SceneBackdrop,
  sky,
  scenery,
  icon,
  title,
  line,
  detail,
  note,
  noteLink,
  footer,
}: RestSceneProps) {
  const styles = useStyles();
  const pose = useScenePose({ entrance, leaving, onLeft, onTouchdown });
  const { width: windowWidth } = useWindowDimensions();

  // The scene fills the card, whatever its width. Until it has been measured, estimate it from
  // the screen: Today's side padding, then the card's own.
  const [measured, setMeasured] = useState(0);
  const unit =
    (measured || windowWidth - 2 * (space.lg + space.md)) / SceneCanvas.WIDTH;

  return (
    <View ref={heroRef} collapsable={false} style={styles.card}>
      <View
        testID='rest-scene'
        style={styles.canvasWrapper}
        onLayout={(e) => setMeasured(e.nativeEvent.layout.width)}
      >
        <Backdrop pose={pose} scenery={scenery} />
        {sky}
        <SpriteBird bird={pose.bird} unit={unit} />
      </View>

      <RestCaption
        icon={icon}
        title={title}
        line={line}
        detail={detail}
        note={note}
        noteLink={noteLink}
      />
      {footer}
    </View>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: space.md,
      borderWidth: 1,
      borderColor: colors.border,
      // As wide as the week strip and the lists below, and set down the way the sky card was.
      marginTop: space.xs,
    },
    canvasWrapper: {
      position: 'relative',
      alignSelf: 'stretch',
      aspectRatio: SceneCanvas.WIDTH / SceneCanvas.HEIGHT,
      borderRadius: radius.md,
      overflow: 'hidden',
    },
  }),
);
