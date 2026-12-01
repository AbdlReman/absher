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

Plain-text values live in `wrangler.jsonc` under `vars`. `wrangler deploy` replaces dashboard plain-text variables with that block, so these two stay set on production deploys:

- `NEXT_PUBLIC_APP_URL` — `https://absher.absher-oficial.workers.dev`
- `CLOUDINARY_CLOUD_NAME` — `bapga3gc`

Branch builds run `npx wrangler preview`. Previews do not inherit `vars` or the Images binding, so the same non-secret values are repeated under `previews`, with `images.binding` set to `IMAGES`.

Secrets are encrypted and are not removed by deploy. Set them in Cloudflare → Workers → absher → Settings → Variables (type Secret), or with `npx wrangler secret put <NAME>`. Do not add them to the repo or to `vars`:

- `MONGODB_URI` — must start with `mongodb+srv://...` (not `mongodb:mongodb+srv://`)
- `JWT_SECRET`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

## Local deploy (optional)

```bash
npm run deploy
```

On Windows, OpenNext may fail with symlink `EPERM`. Prefer Cloudflare CI (Linux) or WSL.
