<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Architecture (Flight Price Notifier course)
- Plain **Vite + React SPA** with React Router (`/`, `/signin`, `/signup`, `/app`). `vite build` → `dist/`; `vercel.json` rewrites every path to `index.html` so deep links like `/app` don't 404. Why: the TanStack Start/SSR template builds green on Vercel but 404s on routes.
- **Supabase is AUTH ONLY** (project `ausdorumngxnyzhjodgw`): only `auth.users`, no custom tables/RPCs/`supabase.from()`. App data lives in DynamoDB on AWS from M1. Why: one source of truth; course rule.
- **Temporary exception:** route subscriptions live in Supabase table `public.subscriptions` (RLS: each user sees only their own rows; schema in `docs/subscriptions.sql`) because the AWS account is not active yet. Move them to DynamoDB when M1 is built. Routes are defined in `src/lib/routes.ts` (TPE→TYO, TPE→SEL, TPE→LON).
- **Payments (ECPay 綠界, 定期定額):** `api/ecpay/checkout` signs an order (Pro NT$299/month, 12 periods) for the browser to post to ECPay; `api/ecpay/notify` (ReturnURL + PeriodReturnURL, replies `1|OK`) and `api/ecpay/result` (OrderResultURL) verify CheckMacValue and call `record_ecpay_payment()` (schema in `docs/memberships.sql`), which only accepts the `ECPAY_CALLBACK_SECRET` env (DB stores just its SHA-256). The owner's merchant is used as soon as `ECPAY_MERCHANT_ID/HASH_KEY/HASH_IV` are set in Vercel (`ECPAY_ENV=stage` forces the public stage merchant 3002607, the default when unset). Never send card data through our servers.
- The Supabase client reads `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY` (in `.env`, and in Vercel env vars). Only the publishable key may ship to the browser, never the service-role key.
- Component files are PascalCase (`AuthForm.tsx`); course skills live in `.claude/skills/`.
