# Flight Price Notifier（機票降價通知）

設定航線與目標價，機票降價就通知你。Set a route and a target price — we email you when the fare drops.

- `/` landing page · `/signin` · `/signup` · `/app` (signed-in dashboard shell)
- Vite + React SPA, deployed on Vercel: https://flight-fare-finder-one.vercel.app/
- Auth: the project's own Supabase (`auth.users` only)
- Built with [Lovable](https://lovable.dev/projects/21e1f159-4c1d-49c5-ac8e-ae6e6ff65f51)

## Development

```sh
npm install
npm run dev      # http://localhost:8080
npm run build    # static SPA in dist/
npm test
```

Environment variables (`.env`, and Vercel → Settings → Environment Variables):

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```
