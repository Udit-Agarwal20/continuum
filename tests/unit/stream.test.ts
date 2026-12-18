import { describe, expect, it } from 'vitest';
import { velocityAt } from '../../src/engine/fields/stream';

describe('Field of Inquiry velocity', () => {
  it('rotates the gradient in the approved direction', () => {
    expect(velocityAt((x, y) => 3 * x - 2 * y, 1, 2, 0.25)).toEqual([-2, -3]);
  });

  it('keeps flow tangent to a constant-value circular boundary', () => {
    const [vx, vy] = velocityAt((x, y) => x * x + y * y - 1, 0.6, 0.8, 0.001);
    expect(vx).toBeCloseTo(1.6, 10);
    expect(vy).toBeCloseTo(-1.2, 10);
    expect(0.6 * vx + 0.8 * vy).toBeCloseTo(0, 10);
  });

  it('produces no motion for a uniform stream function', () => {
    const velocity = velocityAt(() => 5, 0, 0, 0.01);
    expect(Math.hypot(...velocity)).toBe(0);
  });

  it.each([0, -1, Infinity, NaN])('rejects sampling step %s', (step) => {
    expect(() => velocityAt(() => 0, 0, 0, step)).toThrow(RangeError);
  });
});
