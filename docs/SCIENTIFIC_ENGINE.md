# Scientific engine

## Phase 7.1 · implemented

Origin displays a static, accessible `picture`. The reusable [CPU reference](../src/engine/fields/stream.ts) samples a scalar stream function at four offsets using a positive finite step h. It returns `v = (∂ψ/∂y, −∂ψ/∂x)` by centered differences in field coordinates. Unit tests check sign, tangency to a circular level set, constant fields and invalid steps. The page does not run a numerical simulation.

The [renderer contract](../src/engine/rendering/field.ts) separates the future browser host from the backend. The factory accepts a canvas, mode, seed and loss handler. A failed initialization leaves the poster visible. The host supplies backing dimensions, normalized pointer coordinates or null, clamped elapsed seconds and disposal.

## Phase 7.3 · Field of Inquiry

Use signed distance to the approved UA geometry. Make ψ approach a constant along the boundary so the rotated gradient is tangential. Integrate dp/dt = v(p,t). Apply a smooth localized perturbation to ψ, then restore equilibrium on release. This artistic flow model makes no Navier–Stokes accuracy claim. Verify seeded repeatability, normal flux, glyph gaps, return behavior and agreement with the three reference posters.

Full mode uses OGL, WebGL2 and GLSL. Lightweight limits complexity or uses Canvas2D. Still requires no loop. Keep captions and controls accessible throughout. Check motion before initialization. Pause when hidden or offscreen, cap pixel ratio and time step, and reuse buffers. On context loss restore a still and offer retry. Dispose listeners, frame callbacks and GPU objects. Avoid per-frame UI state updates.

## Phase 7.4 · calibrated specifications for future tests

Source 10F reproduction notes (local handoff) and scientific handoff (local handoff).

**Resonance.** Sample `cos(nπx)cos(mπy) − cos(mπx)cos(nπy)` on 191 × 191 unit-square samples, starting with (m, n) = (2, 3). Use interpolated marching squares for zero and faint ±0.032 and ±0.14 contours. Test sign reversal and same zero set on swap, a fully zero field at equal indices and ambiguous cells. Label indices as modes.

**Emergence.** Use a periodic 140 × 140 lattice, separate read/write buffers and explicit Euler with Δt = 1. The Laplacian weights are −1 at center, 0.20 axial and 0.05 diagonal. Verify their sum is zero. Advance both species from the same old state.

```text
du = 0.16 Δu − uv² + F(1 − u)
dv = 0.08 Δv + uv² − (F + k)v
```

For L14 initialize (u,v) = (1,0). Set radius-5 disks to (0.5,0.25). Use zero-based j from 0 through 13 with centers `x = 10 + ((37j + 29j²) mod 120)` and `y = 10 + ((73j + 19j²) mod 120)`. Compare F = 0.024 and 0.035 at k = 0.060 after exactly 5,000 updates. Test periodic seams, initial masks, finite values and stability across the permitted range before exposing controls. Surface invalid states explicitly. Follow board 10F for Stripes, Coral and display thresholds.

Use deterministic CPU fixtures before comparing GPU output. Validate bounded URL parameters, seed, model version, resolution and step count before allocating resources. Export actual generated pixels and configuration. Report clipboard and file operations only after confirmed browser outcomes. Figma receipts are examples.
