/** A spatial slice of the stream function at a fixed time. */
export type StreamFunction = (x: number, y: number) => number;

/**
 * CPU reference for v = (∂ψ/∂y, −∂ψ/∂x), using centred differences.
 * Sample in field coordinates. The caller supplies a step in the same units
 * and defines ψ on both sides of each sample, including near glyph edges.
 */
export function velocityAt(
  psi: StreamFunction,
  x: number,
  y: number,
  step: number,
): readonly [vx: number, vy: number] {
  if (!Number.isFinite(step) || step <= 0) {
    throw new RangeError('Sampling step must be positive and finite.');
  }

  const dx = (psi(x + step, y) - psi(x - step, y)) / (2 * step);
  const dy = (psi(x, y + step) - psi(x, y - step)) / (2 * step);
  return [dy, -dx];
}
