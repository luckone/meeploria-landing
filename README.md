# Meeploria landing

Standalone English and Ukrainian site with a captioned trailer, D1 waitlist and anonymous event totals. Only `public/` is served as static assets. No SMTP, public address list or public analytics dashboard is included.

## Local development

Use Node 22.24 or compatible and run `npm ci`, `npm run check` and `npm run dev`. Visit http://127.0.0.1:8404. Local D1 data lives under the ignored .wrangler directory. Tests run in an isolated Workers emulator.

## Cloudflare Workers Builds

Connect the **meeploria-landing** Worker to **luckone/meeploria-landing** on branch **main**. Use the repository root, npm, build command `npm test` and deploy command `npx wrangler deploy`. Use Node 22.24.0 or newer. Approve D1 provisioning if prompted. Keep the existing custom domain attached to this Worker. Configure DNS through Cloudflare, never in the source repo.

Wrangler provisions or reuses the D1 binding **DB** named **meeploria-marketing**. Keep that binding across deployments. If provisioning is unavailable, create the database in Cloudflare and set its database_id in wrangler.jsonc. The Worker initializes tables on the first API request. Existing local SQLite entries are not uploaded.

Check /api/health for HTTP 200 and {"ok":true}. Verify the root page, trailer seeking, and that /insights and /api/summary return 404. The health endpoint checks database access without inserting a signup. Real invitations require an email service or manual delivery.

## Private reporting

Use the authenticated D1 console. Do not expose query results in the public Worker.

```sql
SELECT language, COUNT(*) AS signups FROM waitlist GROUP BY language;
SELECT day, language, event, detail, total FROM counts ORDER BY day DESC;
```

The event detail for game previews is the numbered image ID. DNT and GPC suppress optional events. Request IPs are used for rate limiting and are not stored in these tables.
