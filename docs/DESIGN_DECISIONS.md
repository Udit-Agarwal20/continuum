# Decisions · Phase 7.1

- **Use the assembled homepage as the visual reference.** Earlier individual studies differ in scale. The final 1440, 768 and 390 exports establish the composition and exact wording. The 360 and 320 runs test narrow reflow.
- **Preserve the artwork independently.** Three lossless WebP crops retain the fine paths, glow, grid and registration marks. All identity text, captions, icons and controls remain HTML or SVG. Static rendering works without graphics support. Keep the original poster when adding a renderer.
- **Keep navigation useful during review.** Origin, the illustration and the early preview notice are the only destinations. The local handoff retains the original Figma routes and contact material.
- **Prefer native controls.** The modal dialog handles keyboard containment and Escape. Closing restores focus. A disclosure exposes the same links without JavaScript. Motion starts in Still, then applies an explicit saved choice or the system setting. A blocked storage API limits persistence to the page.
- **Keep startup small.** The site loads local fonts and a single responsive image. The math reference is used by tests only. No framework hydration, external font request, WebGL loop, analytics or backend is required.
- **Retain the approved type hierarchy.** Variable Newsreader implements the requested weight 450. Its optical size is tuned separately for the name and italic statement. Minor glyph and baseline differences remain relative to the Figma Regular fallback.
