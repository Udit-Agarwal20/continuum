# CONTINUUM · Deployment

[Private GitHub repository](https://github.com/Udit-Agarwal20/continuum) · [Vercel project](https://vercel.com/udit-agarwal20s-projects/continuum)

## Stable build

Use the root Astro app, Node 24.x, `npm ci`, `npm run build` and static `dist`. No adapter, environment file or external API is required. The preview uses both a robots meta directive and an HTTP noindex header. Keep both until full release approval.

## Workflow

Run the [release checks](../README.md) from a clean checkout before publishing. Use `git push -u origin feat/immersive-portfolio` for approved development and inspect the Vercel preview before merging. Only `main` should publish production. The baseline release is `v0.1.0`.

If Git deployment is unavailable, use the official Vercel CLI from a clean checkout. Verify the personal scope and project before any production command.

```sh
vercel link --project continuum --scope udit-agarwal20s-projects
vercel deploy
# Only for an explicitly authorized production release
vercel deploy --prod
```

For rollback, select a previously verified production deployment in Vercel and use Instant Rollback if available. Otherwise redeploy the last good commit from a clean checkout. Verify the homepage, robots headers, assets and domain redirects. Revert the faulty change through a reviewed pull request so the next build stays consistent. Never force-push production.

## Privacy

The repository excludes private review configuration, résumé, Figma archive, original reference captures, research evidence, temporary files, test recordings and caches. The local backup stays outside public assets. Only the root static output is public. The private prototype source remains available for later work. Do not deploy it or publish private review environment variables. Recheck every file under public and dist, including license notices. Noindex is a discovery preference and provides no access protection.

## Domain

The intended primary host is https://codewithudit.tech with https://www.codewithudit.tech redirecting to the apex. Initial external DNS checks found no active web addresses. Leave the existing nameservers and unrelated records intact. Attach domains only after the production URL passes review. Exact project-specific records and verification status will follow the initial deployment.
