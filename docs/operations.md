# Operations

How the site is deployed, configured, and kept healthy. For system design see [architecture.md](architecture.md); for search-facing concerns see [seo.md](seo.md).

## Environments and topology

| Piece | Value |
| --- | --- |
| Cloudflare Worker | `melting-moments` |
| Live URL | `https://melting-moments.samuel-putra101.workers.dev` |
| Page cache | KV namespace `melting-moments-cache`, bound as `VINEXT_KV_CACHE` |
| Convex production deployment | `impartial-woodpecker-979` |
| Convex dev deployment | `impressive-rhinoceros-224` |
| Production domain (target) | `meltingmoments.ca`, DNS not yet pointed at Cloudflare |
| Secondary domain (target) | `guidosgourmet.ca`, redirects into `/guidos` once attached |
| Previous host | Vercel project `melting-moments` (team `samuel-putras-projects-5ae50df2`), no longer deployed to |

The Worker is built with vinext, which compiles the Next.js app with Vite. `NEXT_PUBLIC_CONVEX_URL` is compiled into the build, so the build decides which Convex deployment the site talks to:

- `npm run deploy` sets it to the production deployment, so the live Worker always reads production data.
- Local work (`npm run dev`, `npm run build:cf`, `npm run preview:cf`) reads `.env.local`, written by `npx convex dev`, which points at the dev deployment.

Never upload a `npm run build:cf` build by hand (for example with `npx wrangler deploy`): it points at the dev deployment and would share the production page cache.

`guidosgourmet.ca` needs no separate site: [`src/proxy.ts`](../src/proxy.ts) 301-redirects any request whose host contains `guidosgourmet` to `https://meltingmoments.ca/guidos`, preserving the path.

## Environment variable reference

| Variable | Cloudflare Worker | Convex deployment env | `.env.local` | Purpose |
| --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_CONVEX_URL` | Compiled in by `npm run deploy`, not a Worker setting | No | Yes | Convex deployment URL for server reads and the admin client provider |
| `ADMIN_PASSWORD` | Yes, as a secret | Yes, identical value | Yes, for local admin work (dev Convex must match); `.dev.vars` for `npm run preview:cf` | Admin auth on both sides, see below |
| `RESEND_API_KEY` | Yes, as a secret (not set yet) | No | Optional | Enables transactional email |
| `RESEND_FROM` | Yes, as a secret (not set yet) | No | Optional | Sender address; must be on a Resend-verified domain, otherwise falls back to `onboarding@resend.dev`, which cannot deliver to customers |
| `OWNER_EMAIL` | Yes, as a secret (not set yet) | No | Optional | Recipient for new-inquiry and new-order notifications; defaults to `info@meltingmoments.ca` |
| `CONVEX_DEPLOYMENT` | No | No | Yes (written by `npx convex dev`) | Tells the Convex CLI which deployment to target |

Behavior when a variable is missing is covered in the [README table](../README.md#environment-variables); the two tables should be kept in sync.

Worker secrets are set with `npx wrangler secret put <NAME> --name melting-moments` (it prompts for the value) and apply immediately, with no new deploy. `npx wrangler secret list --name melting-moments` shows which ones exist.

### ADMIN_PASSWORD lives in two places

The same secret does two independent jobs:

1. On the site side (the Worker secret), it is the HMAC key for admin session tokens. [`src/lib/auth.ts`](../src/lib/auth.ts) and [`src/proxy.ts`](../src/proxy.ts) verify the `admin_token` cookie (format `v2.<expiresAtMs>.<hmacHex>`, 7-day lifetime, sliding renewal). The login action compares the submitted password against it.
2. On the Convex side (deployment env), every admin query and mutation calls `assertAdmin` ([`convex/lib.ts`](../convex/lib.ts)), which compares the `adminSecret` argument the Next server passes along against the deployment's own `ADMIN_PASSWORD`. If the deployment variable is unset, every admin call is rejected.

Set both, with identical values:

```bash
# Cloudflare Worker (takes effect immediately)
npx wrangler secret put ADMIN_PASSWORD --name melting-moments

# Convex production deployment (takes effect immediately)
npx convex env set ADMIN_PASSWORD <same value> --prod
```

For local work: put the value in `.env.local` (and `.dev.vars` for the local Worker) and run `npx convex env set ADMIN_PASSWORD <value>` (no `--prod`) against the dev deployment.

## Deployment runbook

Frontend and backend deploy separately, and forgetting the backend half is the most common mistake.

### Frontend (Cloudflare Worker)

From an up to date checkout of `main`:

```bash
npm run deploy
```

This builds the site with vinext against the production Convex deployment and uploads it as a new version of the `melting-moments` Worker, which takes all traffic right away. Wrangler has to be logged in to the Cloudflare account on that machine (`npx wrangler login`, once). Pushing to GitHub does not deploy anything.

`npx wrangler deployments list --name melting-moments` shows the deploy history, and `npx wrangler rollback --name melting-moments` returns to the previous version.

### Backend (Convex)

```bash
npx convex deploy
```

This pushes everything in `convex/` (schema, functions) to the production deployment. During development, `npx convex dev` continuously syncs the same files to the dev deployment; nothing reaches prod until you run `deploy`.

### Schema changes: order of operations

Convex validates every existing document against the schema at deploy time, and a deploy that existing rows violate fails. The codebase convention (see comments in [`convex/schema.ts`](../convex/schema.ts)) is to keep row-compatible types in the schema (for example, status fields stay `v.string()`) and enforce enums at mutation args via `v.union(v.literal(...))`.

1. Write the schema change so existing rows remain valid: new fields optional, types widened rather than narrowed.
2. Deploy Convex first (`npx convex deploy`) so new functions and fields exist before any frontend code calls them.
3. Merge the frontend change to `main` and run `npm run deploy`.
4. Backfill data through a mutation if needed; only then consider tightening the schema, and only after every row conforms.

### Post-deploy verification

1. Load the live URL, confirm real content renders (not fallback copy).
2. Log in at `/admin-login`, make a trivial content edit, confirm it appears on the public page. Visitors in the same region as the editor see it at once; other regions within about a minute, while Cloudflare KV propagates.
3. Revert the edit.

`npx wrangler tail melting-moments` streams live requests, with any errors, while you check.

## Domain cutover checklist

DNS for `meltingmoments.ca` currently points at the legacy host. The cutover is the go-live switch. A Worker can only answer on a custom domain whose DNS zone is on Cloudflare, so the domain's nameservers move to Cloudflare first.

### meltingmoments.ca

1. Cloudflare dashboard: Add a domain, enter `meltingmoments.ca`, choose the Free plan. Cloudflare copies the existing DNS records. Check that any email records (MX, SPF, DKIM) came across, because moving the nameservers moves email routing with them.
2. At the registrar, replace the nameservers with the two Cloudflare nameservers shown. Wait until Cloudflare marks the domain Active (often within an hour, at most a day).
3. In the new Cloudflare zone, delete the `A`, `AAAA` or `CNAME` records for `meltingmoments.ca` and `www` that point at the legacy host. A custom domain needs its hostname free.
4. Workers & Pages, `melting-moments`, Settings, Domains & Routes, Add, Custom domain: add `meltingmoments.ca`. Cloudflare creates the DNS record and the certificate. (The same can be done in `wrangler.jsonc` with a `routes` entry of `{ "pattern": "meltingmoments.ca", "custom_domain": true }` followed by `npm run deploy`.)
5. Send `www` to the apex: Rules, Redirect Rules, create a rule from the "Redirect from WWW to root" template and follow its note about the proxied `www` DNS record.
6. Confirm `https://meltingmoments.ca` serves the site. Spot check: `/admin-login` loads over the new domain, `/quote` 308-redirects to `/contact`, `/gallery` 308-redirects to `/`.
7. Resend dashboard: add and verify `meltingmoments.ca` (publish the DKIM and SPF records Resend provides in the Cloudflare DNS zone).
8. Worker secrets: set `RESEND_API_KEY` and `RESEND_FROM` (an address on the verified domain, for example `inquiries@meltingmoments.ca`), and `OWNER_EMAIL` if notifications should go somewhere other than `info@meltingmoments.ca`.
9. Submit a test inquiry and a test Guido's order; confirm the owner notification and customer confirmation both arrive and the leads appear in `/admin`.

The Resend DNS records can be published at any time; they do not conflict with the records the custom domain uses.

### guidosgourmet.ca

1. Add `guidosgourmet.ca` to Cloudflare the same way and switch its nameservers at the registrar.
2. Add `guidosgourmet.ca` (and `www.guidosgourmet.ca` if wanted) as custom domains on the same `melting-moments` Worker.
3. Verify `https://guidosgourmet.ca/menu` 301-redirects to `https://meltingmoments.ca/guidos/menu` (handled by `src/proxy.ts`, path-preserving).

No Resend setup is needed for this domain; all email sends from the meltingmoments.ca identity.

## Cloudflare plan limits

The account is on the Workers Free plan. The limits that matter for this site:

| Limit | Free plan | How the site uses it |
| --- | --- | --- |
| Requests | 100,000 a day | Every page, form post and image request counts; static files under `/_next/static` do not. |
| CPU time | 10 ms per request | Cached pages use 3 to 6 ms. A fresh page render uses 14 to 40 ms, and up to about 100 ms on a cold instance. Cloudflare tolerates occasional overruns, but a Worker that runs over consistently gets cut off with Error 1102. |
| KV reads and writes | 100,000 reads and 1,000 writes a day | Each page refresh writes about two cache entries. If writes run out, pages still render but stop being cached until the count resets at 00:00 UTC. |
| Image transformations | 5,000 unique a month | The site's photos at the sizes it uses come to a few hundred. |

If the Worker's Metrics tab shows "Exceeded CPU Time Limits", or traffic grows enough to approach the KV write limit, switch the account to Workers Paid ($5 a month). That raises the CPU limit to 30 seconds per request and removes the daily KV limits. No code change is needed.

## Content seeding

[`convex/seed.ts`](../convex/seed.ts) exposes two guarded mutations, `seedMenuItems` and `seedGuidosProducts`. Guards:

- Both require an `adminSecret` argument matching the deployment's `ADMIN_PASSWORD`.
- Both refuse to touch a non-empty table unless `force: true` is passed.
- `force: true` wipes the table before reinserting the hardcoded data, destroying any owner edits. Treat it as dev-only.

Run against the dev deployment (the CLI targets `CONVEX_DEPLOYMENT` from `.env.local` by default):

```bash
npx convex run seed:seedMenuItems '{"adminSecret":"<dev ADMIN_PASSWORD>"}'
npx convex run seed:seedGuidosProducts '{"adminSecret":"<dev ADMIN_PASSWORD>"}'
```

Adding `--prod` targets production. Only do that for a first-time seed of empty tables; never pass `force: true` against prod without a fresh export in hand.

FAQs have no CLI seed. The first FAQ created through `/admin/faq` on an empty table auto-imports the built-in starter FAQs before inserting the new one (see [`src/app/admin/faq/actions.ts`](../src/app/admin/faq/actions.ts)); this keeps the public `/faq` page whole, because any CMS row replaces all of the hardcoded fallback questions.

## Backup and data notes

- Export: Convex dashboard, Data, export snapshot; or `npx convex export --path backup.zip` (add `--prod` for production). Take an export before any schema deploy or forced reseed.
- Tables (all in [`convex/schema.ts`](../convex/schema.ts)): `menuItems`, `inquiries`, `businessSettings`, `faqs`, `testimonials`, `activityLog`, `guidosProducts`, `siteImages`, `guidosOrders`.
- `siteImages` is dormant: the media module was removed, and the table is retained only so existing rows stay valid.
- `activityLog` self-prunes: each write deletes a bounded batch (25) of entries older than 90 days. Do not expect it to be a permanent record.
- Customer leads (`inquiries`, `guidosOrders`) exist only in Convex plus whatever email copies Resend delivered. They are the data that matters most in an export.

## Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Admin login rejects the correct password | `ADMIN_PASSWORD` is not set as a Worker secret, or the login rate limiter is in backoff (5 failures per IP triggers exponential lockout, 30 s doubling up to 32 min) | Set the secret (`npx wrangler secret put ADMIN_PASSWORD --name melting-moments`); or wait out the lockout (it also resets when the Worker instance restarts) |
| Login succeeds but every admin page or action returns "Unauthorized" | `ADMIN_PASSWORD` differs between the Worker secret and the Convex deployment env, or is unset on Convex (`assertAdmin` fails closed) | `npx convex env set ADMIN_PASSWORD <same value> --prod`; effective immediately, no redeploy needed |
| Everyone was logged out at once | Expected after rotating `ADMIN_PASSWORD`: it is the HMAC key, so all existing session tokens fail verification | Log in again |
| Forms save but no emails arrive | `RESEND_API_KEY` unset; or `RESEND_FROM` unset or not on a Resend-verified domain (the `onboarding@resend.dev` fallback cannot deliver to customers); or the owner notification was turned off via the admin "Email on new inquiry" setting (suppresses the owner email only) | Set both secrets, verify the domain in Resend, check the toggle, then check the Worker logs (Cloudflare dashboard, `melting-moments`, Logs, or `npx wrangler tail melting-moments`) for `[Contact API]` errors |
| Content edits do not appear on the public site | Editing a different deployment than you are viewing: local work points at dev Convex, the live Worker at prod. Admin actions call `updateTag('cms')` and `revalidatePath('/', 'layout')`, which clear the KV page cache; visitors far from the editor can see the old page for up to about a minute while KV propagates | Confirm which site you are viewing; worst case the page refreshes within 300 s |
| Public site shows placeholder or outdated fallback copy everywhere | The Worker was built without `NEXT_PUBLIC_CONVEX_URL` (public pages degrade to hardcoded fallbacks instead of failing), or the Convex tables are empty | Deploy with `npm run deploy`, which sets it; seed or enter content |
| Some requests fail with Error 1102 (Worker exceeded resource limits) | The Workers Free CPU limit, see Cloudflare plan limits above | Switch the account to Workers Paid |
| Local build fails with module or type errors that make no sense | Stale build state in `.next`, `dist` or `.vinext` (and sometimes `tsconfig.tsbuildinfo`) after dependency or config changes | `rm -rf .next dist .vinext` and rebuild |
