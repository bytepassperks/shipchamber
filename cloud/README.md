# ShipChamber cloud services

Cloudflare Workers that back the app. Deploy with `wrangler` (Node 22+).

| Worker | Live URL | Purpose |
|---|---|---|
| `api/` | https://api.shipchamber.com | Licenses (D1), admin panel API, transactional email, Dodo Payments webhook, update check, push relay |
| `relay/` | https://relay.shipchamber.com | Private relay (Layer 1 broker, Durable Object per host) |

Production account: `b11e381ce243ff26a6592d43e16894b7`
Production D1: `shipchamber-licenses` (`2fa4d188-adc7-4899-8d91-251c08c05a0d`)

## api

```
cd cloud/api
wrangler d1 execute shipchamber-licenses --remote --file schema.sql
wrangler secret put ADMIN_EMAIL
wrangler secret put ADMIN_PASSWORD
wrangler secret put ADMIN_ORIGINS        # comma-separated, e.g. https://shipchamber.com,https://www.shipchamber.com
wrangler secret put ADMIN_TOKEN          # legacy bearer token for /v1/admin/license/*
wrangler secret put DODO_API_KEY
wrangler secret put DODO_WEBHOOK_SECRET  # from the Dodo dashboard webhook
wrangler secret put RESEND_API_KEY       # from the Resend dashboard
wrangler secret put MAIL_FROM            # e.g. ShipChamber <noreply@shipchamber.com>
wrangler secret put MAIL_REPLY_TO        # e.g. support@shipchamber.com
wrangler deploy
```

`wrangler deploy` preserves existing secrets; only the variables in `[vars]` are managed by this file.
Optional var `DODO_PRODUCT_ID` restricts license issuance to one product.

Endpoints:

- `POST /v1/license/{activate,validate,deactivate}` `{ key, installId }` — used by the app.
- `GET  /v1/license/claim?payment_id=` — thank-you page fetches the key after checkout.
- `POST /v1/webhooks/dodo` — payment events issue and revoke keys.
- `POST /v1/admin/login`, `POST /v1/admin/logout`, `GET /v1/admin/me` — admin session auth.
- `GET|POST /v1/admin/licenses`, `GET|PATCH|DELETE /v1/admin/licenses/:id` — license CRUD.
- `POST /v1/admin/licenses/:id/regenerate`, `POST /v1/admin/licenses/:id/email`,
  `DELETE /v1/admin/licenses/:id/seats[/:installId]` — key, email and seat actions.
- `GET /v1/admin/{stats,settings,audit,emails,webhooks,licenses.csv}` — admin reads.
- `POST /v1/admin/license/{issue,revoke}` — legacy `Authorization: Bearer <ADMIN_TOKEN>`.
- `POST /v1/update/check` — latest GitHub release of `bytepassperks/shipchamber`.
- `POST /v1/push/send` — APNs relay.

## relay

```
cd cloud/relay && wrangler deploy
```

Protocol: `packages/web/server/lib/relay/DOCUMENTATION.md`. Host sockets are
verified with the ECDSA signature over `${ts}.${serverId}.${role}.${connectionId}`;
client sockets carry no auth (the E2EE tunnel authenticates end-to-end).

## Custom domain

`shipchamber.com` is on the production account, and the custom domains
`api.shipchamber.com` and `relay.shipchamber.com` are bound to these Workers.
The app defaults already point at them (`packages/web/server/lib/license/service.js`,
`packages/web/server/lib/relay/service.js`,
`packages/web/server/lib/package-manager.js`,
`packages/web/server/lib/notifications/apns-runtime.js`, `packages/vscode/src/bridge.ts`).
