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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- The storefront (Meridian) is the demo target; Sentinel is a separate ops UI. Actual agents/recovery live in an external FastAPI backend — the frontend never fakes a resolved incident. Why: spec forbids simulated successful recovery.
- Sentinel backend calls go through `src/lib/sentinel/services.ts` (axios client in `client.ts`, base URL `VITE_SENTINEL_API_URL`); hooks in `hooks.ts` fall back to `mock.ts` and tag data `source: "demo"` so UI shows DEMO DATA. Why: clean live/mock separation; no mock data inside UI components.
- Demo failure scenarios live in `src/lib/scenarios.ts` + `faults.tsx` (localStorage) and are read by simulated services (`catalog-service.ts`, `store.tsx`). Why: faults affect only this browser's demo app.
- Catalogue is static in `src/lib/catalog.ts`; every category keeps at least 10 products (tested in `src/test/pricing.test.ts`). Why: user requirement.
- Cart, wishlist, orders and demo accounts persist in localStorage via `src/lib/store.tsx`. Why: spec is frontend-only.
