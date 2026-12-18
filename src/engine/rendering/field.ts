export type FieldMode = 'full' | 'lightweight' | 'still';

/** The host owns animation scheduling. Still mode needs only the HTML poster. */
export interface FieldRenderer {
  /** Backing-store pixels after the host caps pixel ratio and resolution. */
  resize(width: number, height: number): void;
  /** Normalized canvas coordinates for pointer or touch. Null releases the field. */
  setPointer(point: Readonly<{ x: number; y: number }> | null): void;
  /** Called with a clamped time step only while visible and motion is enabled. */
  render(deltaSeconds: number): void;
  /** Release listeners and graphics resources on unmount or backend change. */
  dispose(): void;
}

/** Leave the poster visible if initialization fails or the context is lost. */
export type CreateFieldRenderer = (options: {
  canvas: HTMLCanvasElement;
  mode: Exclude<FieldMode, 'still'>;
  seed: number;
  onContextLost: () => void;
}) => FieldRenderer | null;
