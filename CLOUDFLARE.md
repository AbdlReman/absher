# Deploy Absher Admin to Cloudflare Workers

Plain `npm run build` + `npx wrangler deploy` **does not work** for Next.js.
You must use the OpenNext Cloudflare adapter.

## Cloudflare Workers Builds settings

| Setting | Value |
|--------|--------|
| Root directory | `/` (repo root is the admin app) |
| Build command | `npx opennextjs-cloudflare build` |
| Deploy command | `npx wrangler deploy` |

## Required build / runtime variables

Plain-text values live in `wrangler.jsonc` under `vars`. `wrangler deploy` replaces dashboard plain-text variables with that block, so this stays set on production deploys:

- `NEXT_PUBLIC_APP_URL` — `https://absher.absher-oficial.workers.dev`

Branch builds run `npx wrangler preview`. Previews do not inherit `vars`, the Images binding, or R2 bindings, so those are repeated under `previews`.

Workers Observability (logs and traces) is enabled in `wrangler.jsonc`. `console.error` from the Worker is captured in the Cloudflare dashboard. Preview deployments use the same top-level observability settings.

Photo and document uploads use the R2 binding `UPLOADS` (bucket `absher-uploads`), including for previews. Create that bucket before deploying. The Worker stores each file with `env.UPLOADS` and saves a URL on `NEXT_PUBLIC_APP_URL`, served by `GET /api/files/...`. Cloudinary is not used.

Secrets are encrypted and are not removed by deploy. Set them in Cloudflare → Workers → absher → Settings → Variables (type Secret), or with `npx wrangler secret put <NAME>`. Do not add them to the repo or to `vars`:

- `MONGODB_URI` — must start with `mongodb+srv://...` (not `mongodb:mongodb+srv://`)
- `JWT_SECRET`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

## Local deploy (optional)

```bash
npm run deploy
```

On Windows, OpenNext may fail with symlink `EPERM`. Prefer Cloudflare CI (Linux) or WSL.
