# CONTINUUM

- Read [status](docs/IMPLEMENTATION_STATUS.md) first. Phase 7.1 is the public early preview. The separate Phase 7.1D renderer remains experimental. Wait for explicit approval before starting another phase, committing, pushing or deploying.
- Follow the approved Figma frames for appearance, final handoff for implementation and calibrated science, then the development brief for scope and acceptance. Use the local reference map when available. Preserve Figma, the archive, originals under `Continuum/` and approved implementation. Avoid generic redesigns and page screenshots as UI.
- Extend the [static Astro shell](docs/BLUEPRINT.md) with strict TypeScript, native CSS, self-hosted WOFF2 and Lucide. Keep personal data typed and centralized. Verify claims, status, links, public contact details and licenses against [content evidence](docs/CONTENT_VERIFICATION.md).
- Reuse [tokens and type](docs/DESIGN_SYSTEM.md). Compare real browser output at 1440, 768, 390, 360 and 320. Keep semantic text, visible focus, 44 px targets, keyboard access, 200% reflow, reduced motion and usable HTML without scripts or graphics. Target WCAG 2.2 AA.
- Keep [mathematics](docs/SCIENTIFIC_ENGINE.md) independent of UI and rendering. Test invariants and deterministic CPU references before GPU comparison. Never represent a poster as a simulation.
- Use npm and preserve the lockfile. Verify compatibility and licenses before adding dependencies. Reserve React islands, OGL/WebGL2, GLSL, Canvas2D, SVG, Astro collections, MDX, KaTeX and Shiki for approved work that needs them.
- Run `npm run check`, `npm test`, `npm run build`, then `npm run test:browser`. Inspect screenshots and actual behavior. Record executed results, omissions and blockers in status. Never fabricate a pass.

## Deployment

- Follow [the deployment guide](docs/DEPLOYMENT.md). Production tracks main. Use feat/immersive-portfolio only after Phase 7.2 approval. Review Vercel previews before merging.
- Keep the build rooted here with Node 24, npm ci and static dist output. Never publish a prototype, the local handoff, recordings or private documents.
- Review staged paths, public assets and the complete clean build before release. Keep noindex and local preview links until publication is approved. Preserve unrelated DNS records.
