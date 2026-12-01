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

Add these in Cloudflare → Workers → absher → Settings → Variables:

- `MONGODB_URI` — must start with `mongodb+srv://...` (not `mongodb:mongodb+srv://`)
- `JWT_SECRET`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `NEXT_PUBLIC_APP_URL` — your worker URL, e.g. `https://absher....workers.dev`

## Local deploy (optional)

```bash
npm run deploy
```

On Windows, OpenNext may fail with symlink `EPERM`. Prefer Cloudflare CI (Linux) or WSL.
