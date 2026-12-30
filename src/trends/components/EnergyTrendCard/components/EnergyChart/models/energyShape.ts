import { ChartEdge } from '@shared/models/chartEdge';
import type { EnergyPoint } from '@/domain/food/models/energyBalance';

type Dot = {
  x: number;
  use: number;
  logged: number;
  low: number;
  high: number;
};
/** Neighbouring points with an estimate; a gap in the history starts a new one. */
type Run = { dots: Dot[]; use: string; logged: string; band: string };

export class EnergyChartSize {
  static readonly H = 90;
  /** Calories left clear above and below what is drawn. */
  static readonly PAD = 50;
}

export function energyShape(
  points: readonly EnergyPoint[],
  width: number,
): {
  /** One per point, null where there was no estimate. */
  dots: (Dot | null)[];
  runs: Run[];
} {
  const { H, PAD } = EnergyChartSize;
  const values = points.flatMap(({ burn }) =>
    burn ? [burn.low, burn.high, burn.meanIntake] : [],
  );
  const min = Math.min(...values) - PAD;
  const max = Math.max(...values) + PAD;
  const y = (v: number) => H - ((v - min) / (max - min)) * H;
  const x = (i: number) => ChartEdge.x(i, points.length, width);
  const at = (px: number, py: number) => `${px.toFixed(1)},${py.toFixed(1)}`;

  const dots = points.map(({ burn }, i) =>
    burn
      ? {
          x: x(i),
          use: y(burn.kcal),
          logged: y(burn.meanIntake),
          low: y(burn.low),
          high: y(burn.high),
        }
      : null,
  );

  const groups: number[][] = [];
  points.forEach(({ burn }, i) => {
    if (!burn) return;
    if (i > 0 && points[i - 1].burn) groups[groups.length - 1].push(i);
    else groups.push([i]);
  });
  const runs = groups.map((group) => {
    const inRun = group.map((i) => dots[i]!);
    const edge = (key: 'low' | 'high') => inRun.map((d) => at(d.x, d[key]));
    return {
      dots: inRun,
      use: inRun.map((d) => at(d.x, d.use)).join(' '),
      logged: inRun.map((d) => at(d.x, d.logged)).join(' '),
      band: [...edge('high'), ...edge('low').reverse()].join(' '),
    };
  });
  return { dots, runs };
}
