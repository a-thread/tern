import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  StyleSheet,
  useWindowDimensions,
  View,
  type HostInstance,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useReduceMotion } from '../../hooks/useReduceMotion';
import { measureInWindow } from '../../utils/measureInWindow';
import { RewardBurst } from './components/RewardBurst/RewardBurst';
import { useNewLogs, type NewLog } from './hooks/useNewLogs';
import { Rewards } from './models/rewards';
import type { LogKind } from './models/logKind';
import type { DayLogs } from './models/logged';

/** The target for rows folded out of sight, so their rewards still burst from the list. */
export const FOLDED_ROWS = 'folded';

class Origin {
  /** A tall card bursts from near its title, not its middle. */
  static readonly FROM_TOP = 30;
  /** Room kept above and below, so a row scrolled out of sight still bursts on screen. */
  static readonly HEADROOM = 110;
  static readonly FOOTROOM = 50;
}

type Targets = Map<string, React.RefObject<HostInstance | null>>;
type Playing = { id: number; kind: LogKind; x: number; y: number };

const TargetsContext = createContext<Targets | null>(null);

/** Marks where a reward bursts from: a kind's row, or `kind:spot` for one meal's card. */
export function LogRewardTarget({
  name,
  children,
}: {
  name: string;
  children: React.ReactNode;
}) {
  const targets = useContext(TargetsContext);
  const ref = useRef<HostInstance>(null);

  useEffect(() => {
    targets?.set(name, ref);
    return () => {
      if (targets?.get(name) === ref) targets.delete(name);
    };
  }, [targets, name]);

  return (
    <View ref={ref} collapsable={false}>
      {children}
    </View>
  );
}

/** Wraps a screen's content and plays each new log's reward over it. Touches pass straight through. */
export function LogRewardLayer({
  logs,
  style,
  children,
}: {
  logs: DayLogs;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) {
  const still = useReduceMotion();
  const layerRef = useRef<HostInstance>(null);
  const targets = useRef<Targets>(new Map()).current;
  const nextId = useRef(0);
  const screen = useWindowDimensions();
  const size = `${screen.width}x${screen.height}`;
  // The layer's tallest in a window this size: a closing sheet's keyboard can still be shrinking it.
  const tallest = useRef({ size, height: 0 });
  const [playing, setPlaying] = useState<Playing[]>([]);

  const play = useCallback(
    async ({ kind, spot }: NewLog) => {
      if (still) return;
      const target =
        targets.get(`${kind}:${spot}`) ??
        targets.get(kind) ??
        targets.get(FOLDED_ROWS);
      const [layer, box] = await Promise.all([
        measureInWindow(layerRef),
        target ? measureInWindow(target) : null,
      ]);
      if (!layer) return;
      const x = box ? box.x - layer.x + box.width / 2 : layer.width / 2;
      const wanted = box
        ? box.y - layer.y + Math.min(box.height / 2, Origin.FROM_TOP)
        : layer.height;
      const full = tallest.current.size === size ? tallest.current.height : 0;
      const y = Math.max(
        Origin.HEADROOM,
        Math.min(wanted, Math.max(layer.height, full) - Origin.FOOTROOM),
      );
      const id = ++nextId.current;
      setPlaying((prev) => [...prev, { id, kind, x, y }]);
    },
    [still, targets, size],
  );
  useNewLogs(logs, play);

  return (
    <TargetsContext.Provider value={targets}>
      <View
        ref={layerRef}
        collapsable={false}
        style={style}
        onLayout={({ nativeEvent }) => {
          const { height } = nativeEvent.layout;
          const kept =
            tallest.current.size === size ? tallest.current.height : 0;
          tallest.current = { size, height: Math.max(kept, height) };
        }}
      >
        {children}
        <View style={StyleSheet.absoluteFill} pointerEvents='none'>
          {playing.map((p) => (
            <RewardBurst
              key={p.id}
              reward={Rewards[p.kind]}
              x={p.x}
              y={p.y}
              onDone={() =>
                setPlaying((prev) => prev.filter((q) => q.id !== p.id))
              }
            />
          ))}
        </View>
      </View>
    </TargetsContext.Provider>
  );
}
