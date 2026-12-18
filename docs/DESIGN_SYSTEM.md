# Visual system

The handoff (local handoff) defines the complete scale. The implementation lives in [tokens.css](../src/styles/tokens.css), [typography.css](../src/styles/typography.css), [global.css](../src/styles/global.css) and [motion.css](../src/styles/motion.css).

## Layout

| Reference width | Content | Columns | Edge / gutter | Header | Major spacing | Name / italic / intro |
| --- | --- | --- | --- | --- | --- | --- |
| 1440 | 1280 | 12 | 80 / 24 | 72 | 128 | 112 / 56 / 22 |
| 768 | 704 | 8 | 32 / 16 | 64 | 96 | 80 / 42 / 20 |
| 390 | 350 | 4 | 20 / 12 | 64 | 76 | 60 / 32 / 18 |

Sizes are CSS pixels at a 16 px root. Piecewise `clamp()` scales pass through all three anchors. The header expands at 45rem of available width. At 68rem the chapter switches from text followed by artwork to two columns, with 41% for text and 58.125% for the plate. At intermediate desktop widths the italic line scales with the column. At 320 px the statement wraps and the actions stack. Never fix the copy height.

Newsreader variable normal and italic carry editorial type. Use 450 with −0.035em tracking and 0.98 leading for the name. Use italic 400 with −0.025em tracking and 1.1 leading for the statement. Manrope handles intro, navigation and controls. IBM Plex Mono labels use uppercase and +0.10em tracking. Long text targets 65ch. Use the 4, 6, 8 and 12 px radius roles for diagrams, actions, projects and dialogs respectively.

## Chapter colors

Assign `data-surface` at section boundaries. Components inherit semantic variables for background, surface, elevation, three text levels, decorative and functional borders, accent, focus, warning and error. The selected surface determines ink and contrast. Avoid a global palette inversion.

| Chapter | Surface | Accent |
| --- | --- | --- |
| 01 The Origin | Forest | Jade radiant |
| 02 From Ideas to Systems | Ivory | Jade ink |
| 03 The Architecture of Intelligence | Neutral 900 | Violet radiant |
| 04 Built in the Open | Neutral 100 | Glacier ink |
| 05 Order Within Chaos | Forest | Gold radiant |
| 06 The Human Behind the Code | Ivory | Coral ink |
| 07 Thinking in Public | Ivory | Jade ink |
| 08 Let’s Create Something | Forest | Jade radiant |

Six gradient definitions preserve the specified color sequences, with Oklab where supported. The CSS reference omits numeric stops and angles. The unused gradient tokens use even spacing and provisional directions pending inspection of the corresponding fills. Origin’s field lighting comes directly from the approved plates. All live type sits on opaque surfaces.

## Behavior and checks

`data-motion` defaults to `still` in HTML. The system preference applies until an explicit choice is saved as `continuum:motion`. A single choice updates both controls. CSS applies the 100 ms press, 160 ms hover and 240 ms menu entry in Motion. Other timing tokens are reserved for future components. Use the handoff’s 1 / 180 / 27 mass, stiffness and damping for future field return.

Target WCAG 2.2 AA. Check 4.5∶1 for body copy, 3∶1 for large type and functional boundaries, two-pixel keyboard outlines, 44 px targets, logical focus order and reflow with 200% text. Test real surfaces whenever artwork, gradients or opacity change. The 48 handoff pairs (local handoff) describe flat colors only.
