# CONTINUUM · Udit Agarwal

[Live early preview](https://continuum-weld-nine.vercel.app/) · [Private repository](https://github.com/Udit-Agarwal20/continuum) · [Deployment](docs/DEPLOYMENT.md) · [Status](docs/IMPLEMENTATION_STATUS.md)

The public early preview contains **01 / The Origin** and three responsive compositions of *The Field of Inquiry*. Its navigation stays within the published page. The static build has no environment requirements. On `feat/immersive-portfolio`, Phase 7.2 adds all eight chapters, 12 inner pages and a custom 404. This branch is for Vercel Preview only. Its mathematical illustrations are stills. The résumé is a limited HTML summary and the example note is a draft.

## Run and verify

Use Node 24.15 or newer in the 24.x line, npm and installed Google Chrome.

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 4321
```

In a separate terminal at the repository root, run the release checks in order.

```sh
npm run check
npm test
npm run build
npm run test:browser
```

The browser tests start a static preview on port 4322 and write local captures to `test-results/review/`. Vercel builds only the root application. Production follows `main`. Use `feat/immersive-portfolio` for approved development and review its preview deployment first.

The [isolated prototype](experiments/immersive-prototype/) has a separate lockfile. Run `npm ci` and `npm run dev` in that directory to review B on port 4350 under `/b/`. Private review content is optional. Keep all review builds local.

[Architecture](docs/BLUEPRINT.md) · [Design system](docs/DESIGN_SYSTEM.md) · [Decisions](docs/DESIGN_DECISIONS.md) · [Science](docs/SCIENTIFIC_ENGINE.md) · [Content](docs/CONTENT_VERIFICATION.md) · [Agent guidance](AGENTS.md)
