# Kailuna Academy — Cloudflare migration

Target: `https://academy.kailuna.co`, Worker `kailuna-academy`, Workers Free. GitHub repository remains `gabeincal/clock-academy` on `main`. No paid services, database, account system or email service is provisioned by this change.

## First deployment (dashboard)

1. In Cloudflare Workers & Pages, create a Worker using the GitHub repository connection, authorize the existing repository, and name the Worker exactly `kailuna-academy`.
2. Production branch: `main`; root directory: repository root; build command: `node scripts/build-web.cjs`; deploy command: `npx wrangler deploy`. Do not use `npm run build`, which is the native iOS bundle build and removes the web updater/service worker.
3. Keep Workers Free. Deploy and inspect the actual workers.dev URL shown by Cloudflare. Confirm the home screen, version.json, both languages, narration, music, service worker, offline reload and update checks.
4. Once verified, open the Worker's Settings > Domains & Routes > Add > Custom Domain and enter `academy.kailuna.co`. Cloudflare manages DNS and TLS for a zone it controls. If an existing conflicting DNS record exists for this exact hostname, inspect and remove only that record as needed; don't modify unrelated records. No manually guessed CNAME is required.
5. Retain the GitHub Pages deployment for rollback. Verify the custom domain separately.

## Alternative first deployment from the owner's Mac

```sh
git pull --rebase --autostash origin main
node scripts/build-web.cjs
npx wrangler login
npx wrangler deploy
```

If using the CLI first, connect the same repository in Worker Settings > Build afterward for automatic deploys. Do not paste credentials into chat or commit secrets.

## Data and compatibility

The new host has a different browser origin. Existing PWA/web localStorage, service worker caches, and profiles do not automatically move from github.io. Do not disable or redirect the old host until an explicit local progress export/import migration is implemented and tested. Native iOS remains bundled and retains its bundle ID and local storage. This is an infrastructure-only change; the in-app rebrand and server-side accounts/sync are separate releases.

The allowlisted web build preserves the PWA and all MP3/WebP media, excluding source tools, native files, repository metadata and app-store source assets. It enforces Workers Free static file count and individual file size limits. Cloudflare credentials, billing and domain settings are deliberately outside the repository.

References: https://developers.cloudflare.com/workers/static-assets/migration-guides/github-pages-to-workers/ and https://developers.cloudflare.com/workers/configuration/routing/custom-domains/

## Deployment trigger diagnostic

2026-12-20: Owner-approved documentation-only commit to test automatic Workers Builds on pushes to main. Verify the resulting build and live version separately.
