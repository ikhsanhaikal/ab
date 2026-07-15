# Webhook Service Demo

Two apps:

- **[webhook-service](webhook-service)** — the webhook provider. Subscribers register a URL + event types, you publish events, it queues and retries delivery to each subscriber.
- **[webhook-client](webhook-client)** — a dummy Express "customer server" used to exercise the service: registers itself, receives events, lets you inspect what arrived.

Everything is in-memory (no database) — state resets on restart. This is a demo of the request/response shapes and delivery/retry mechanics, not a production build.

## Prerequisites

- Node 18+ (the scaffold was built and tested on `v18.19.0`)

## Running it

```bash
# terminal 1 — the webhook service
cd webhook-service
npm install
npm run start
# → http://localhost:3000

# terminal 2 — the dummy client
cd webhook-client
npm install
npm start
# → http://127.0.0.1:4000
```

## Swagger docs

Both apps expose interactive API docs — use "Try it out" instead of curl:

- **webhook-service**: http://localhost:3000/docs
- **webhook-client**: http://127.0.0.1:4000/docs

## Demo flow

```bash
# 1. client registers itself with the service (see webhook-client routes below)
curl -X POST http://127.0.0.1:4000/subscribe -H 'content-type: application/json' \
  -d '{"events":["order.paid"]}'

# 2. simulate an event happening
curl -X POST http://localhost:3000/events/publish -H 'content-type: application/json' \
  -d '{"eventType":"order.paid","payload":{"orderId":"123","amount":42}}'

# 3. confirm it arrived
curl http://127.0.0.1:4000/received
```

---

## webhook-service (`:3000`)

### `events`

| Method | Path | What it does |
|---|---|---|
| `POST` | `/events` | Register a `url` for one or more `events` (event types). Duplicate `(url, eventType)` pairs are silently skipped — response separates newly `registered` entries from `skipped` ones so partial re-registration is safe to retry. |
| `DELETE` | `/events` | Unsubscribe a `url` from specific `events`, or omit `events` to remove every subscription for that url. |
| `GET` | `/events` | List every current subscription (debugging/inspection). |
| `POST` | `/events/publish` | Simulate an event occurring. Writes one immutable `EventRecord`, then queues one `DeliveryQueueItem` per matching subscriber. Returns immediately — delivery itself happens asynchronously via the background worker, not inline in this request. |

### `deliveries`

| Method | Path | What it does |
|---|---|---|
| `GET` | `/deliveries` | List delivery attempts, optionally filtered by `?status=` (`pending`/`delivered`/`failed`/`exhausted`) or `?eventType=`. |
| `GET` | `/deliveries/:id` | Full record for one delivery — status, attempt count, last error/HTTP status, next retry time. |
| `POST` | `/deliveries/:id/resend` | Manually re-arm a delivery (typically one that's `exhausted`) for another push attempt — resets `attemptCount` to 0 and schedules it immediately. |

**Retry behavior:** failed deliveries retry with exponential backoff + jitter (up to 5 attempts, capped delay) before flipping to `exhausted`. Nothing is ever deleted on failure — the record just stops auto-retrying until someone calls `resend`. Delivery order across subscribers/events is **not** guaranteed.

---

## webhook-client (`:4000`)

A stand-in for "a customer's server." Config via env vars: `PORT` (default `4000`), `WEBHOOK_SERVICE_URL` (default `http://127.0.0.1:3000`).

| Method | Path | What it does |
|---|---|---|
| `POST` | `/webhook` | **The receiver.** This is the URL registered with the webhook service — it's where deliveries actually land. Logs the incoming `{eventType, payload}`, stores it in memory, responds `200`. |
| `GET` | `/received` | Lists every event this client has received so far, for visual confirmation that delivery worked. |
| `POST` | `/subscribe` | Convenience wrapper — forwards `{events: [...]}` to the webhook service's `POST /events`, using this client's own `/webhook` URL. Same request/response shape as `POST /events` on webhook-service (see above) — not re-documented here since it's a thin passthrough. |
| `DELETE` | `/subscribe` | Same idea, forwards to the webhook service's `DELETE /events`. |
