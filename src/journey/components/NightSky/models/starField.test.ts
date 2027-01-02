import { StarField } from './starField';

const { STARS } = StarField;

describe('StarField', () => {
  it('does not step from star to star, which draws them in lines', () => {
    const wrap = (n: number) => (((n % 1) + 1) % 1).toFixed(2);
    const steps = STARS.slice(1).map(
      (star, i) => `${wrap(star.x - STARS[i].x)} ${wrap(star.y - STARS[i].y)}`,
    );
    expect(new Set(steps).size).toBeGreaterThan(STARS.length / 2);
  });

  it('keeps every star in the sky and gives each group some', () => {
    for (const { x, y } of STARS) {
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(1);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(1);
    }
    expect(new Set(STARS.map((star) => star.group)).size).toBe(
      StarField.GROUPS,
    );
  });
});
