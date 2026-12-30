import type { EnergyPoint } from '@/domain/food/models/energyBalance';
import { ChartEdge } from '@shared/models/chartEdge';
import { EnergyChartSize, energyShape } from './energyShape';

const WIDTH = 340;
const point = (kcal: number | null): EnergyPoint => ({
  day: '2026-08-02',
  burn:
    kcal === null
      ? null
      : { kcal, low: kcal - 150, high: kcal + 150, meanIntake: kcal - 400 },
});

describe('energyShape', () => {
  it('breaks the lines where there was no estimate instead of joining across', () => {
    const { dots, runs } = energyShape(
      [2100, 2150, null, 2200, 2250].map(point),
      WIDTH,
    );
    expect(runs.map((r) => r.dots.length)).toEqual([2, 2]);
    expect(dots[2]).toBeNull();
    expect(dots[4]?.x).toBe(WIDTH - ChartEdge.INSET);
  });

  it('keeps the band and both lines inside the chart', () => {
    const { runs } = energyShape([2100, 2300].map(point), WIDTH);
    const ys = [runs[0].band, runs[0].use, runs[0].logged]
      .flatMap((line) => line.split(' '))
      .map((pair) => Number(pair.split(',')[1]));
    expect(Math.min(...ys)).toBeGreaterThan(0);
    expect(Math.max(...ys)).toBeLessThan(EnergyChartSize.H);
  });

  it('places a lone estimate with real coordinates', () => {
    const { dots } = energyShape([point(2100)], WIDTH);
    expect(dots[0]).toMatchObject({ x: WIDTH / 2 });
    expect(Number.isFinite(dots[0]!.use)).toBe(true);
    expect(dots[0]!.high).toBeLessThan(dots[0]!.use);
    expect(dots[0]!.low).toBeGreaterThan(dots[0]!.use);
  });
});
