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

The intended primary host is https://codewithudit.tech with https://www.codewithudit.tech redirecting to the apex. Initial external DNS checks found no active web addresses. Leave the existing nameservers and unrelated records intact. The domains were attached after the production URL passed review. See the external DNS steps below.

## Initial release · 18 December 2026

[Public preview](https://continuum-weld-nine.vercel.app/) · [Initial build](https://continuum-30282nop8-udit-agarwal20s-projects.vercel.app/) · [Deployment history](https://vercel.com/udit-agarwal20s-projects/continuum/deployments) · [Tagged source](https://github.com/Udit-Agarwal20/continuum/tree/v0.1.0)

The private repository belongs to Udit-Agarwal20. The GitHub integration on the personal Vercel project uses production branch `main`. The baseline tag resolves to `82d68c4edbc9183d6f22bff11680e75ea6158a83`. Use the public preview alias for sharing. Separate deployment URLs may require authentication. Review development builds in Vercel under Deployments, filtered by branch. Check that the target is Preview and the commit matches the pushed branch. Avoid the production flag on development branches.

The initial deployment was requested from the GitHub commit after linking. Vercel reported READY for the root project using Node 24.x. Chrome checked 1440, 768, 390, 360 and 320 px, mobile menu focus, reduced motion, manual preference persistence, font loading and all three artwork sizes. Both noindex directives were present. All 13 published files matched the clean local build byte for byte. Twelve requests for private and experimental paths returned forbidden or missing responses. No unexpected page or console errors were observed.

## External DNS action

Vercel accepted both names and recorded ownership as verified. Both names still had invalid routing at the initial check. The authoritative DNS service is external, on ns1–ns4.dns.host. The apex had no address record and www did not resolve. No active website or conflicting web records were observed. No DNS records were changed by this deployment.

Use the provider managing the existing zone. Open DNS management for codewithudit.tech and add both apex addresses in the same record set. Enter www as a CNAME. A blank host may represent the apex in some dashboards. Use the provider default if 300 seconds is unavailable. Vercel supplied the record targets through its domain verification command. The TTL is a suggested initial setting.

| Type | Host | Value | TTL | Conflict at inspection |
| --- | --- | --- | --- | --- |
| A | @ | 216.198.79.1 | 300 s | None |
| A | @ | 64.29.17.1 | 300 s | None |
| CNAME | www | d92779ce0d2c4f21.vercel-dns-017.com. | 300 s | None |

Leave nameservers, mail, SPF, DKIM, DMARC, verification records and other hosts untouched. If records have appeared since inspection, reconcile them before replacing anything. Keep the Vercel 308 redirect from www to the apex. Certificate issuance, redirects and live custom-host loading remain unverified until DNS resolves.

After saving the records, check the [project’s Domains panel](https://vercel.com/udit-agarwal20s-projects/continuum/settings/domains) and run the following without suppressing TLS errors.

```sh
dig +short codewithudit.tech A
dig +short www.codewithudit.tech CNAME
vercel domains verify codewithudit.tech --scope udit-agarwal20s-projects
vercel domains verify www.codewithudit.tech --scope udit-agarwal20s-projects
curl -IL http://codewithudit.tech/
curl -IL https://codewithudit.tech/
curl -IL http://www.codewithudit.tech/
curl -IL https://www.codewithudit.tech/
```

Confirm that every chain ends at the HTTPS apex with a successful page, a trusted certificate and the expected early preview. Vercel's [domain setup guide](https://vercel.com/docs/domains/working-with-domains/add-a-domain) describes the external DNS workflow.
