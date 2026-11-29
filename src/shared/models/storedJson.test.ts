import { StoredShape } from './storedJson';

describe('StoredShape', () => {
  it('saves the current version and reads it back without it', () => {
    const shape = new StoredShape(1);
    const stored = shape.stamp({ quantity: 2 });
    expect(stored).toEqual({ quantity: 2, v: 1 });
    expect(shape.read(stored)).toEqual({ quantity: 2 });
  });

  it('reads a value saved before versions as version 1', () => {
    expect(new StoredShape(1).read({ quantity: 2 })).toEqual({ quantity: 2 });
  });

  it('upgrades an older version step by step', () => {
    const shape = new StoredShape(3, {
      1: (o) => ({ ...o, grams: o.oz === undefined ? 0 : Number(o.oz) * 28 }),
      2: ({ oz: _oz, ...o }) => ({ ...o, unit: 'g' }),
    });
    expect(shape.read({ oz: 2 })).toEqual({ grams: 56, unit: 'g' });
    expect(shape.read({ grams: 10, oz: 1, v: 2 })).toEqual({
      grams: 10,
      unit: 'g',
    });
  });

  it('reads a newer version as it is, and nothing that is not an object', () => {
    const shape = new StoredShape(1);
    expect(shape.read({ quantity: 2, extra: true, v: 4 })).toEqual({
      quantity: 2,
      extra: true,
    });
    expect(shape.read(null)).toBeNull();
    expect(shape.read([1, 2])).toBeNull();
    expect(shape.read('text')).toBeNull();
  });
});
