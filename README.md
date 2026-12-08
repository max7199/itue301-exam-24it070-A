# SwiftParcel - AWDF Exam - 24IT070


## Frontend Run Instructions

```bash
cd frontend
npm install
npm run dev
```

## Bundle Size Evidence (Task 2 Preparation)

- **Before (`AgentPanel` eager import):** `dist/assets/index-DQTB8DYF.js` — `271.15 kB` (`85.81 kB` gzip)
- **After (`React.lazy` + `Suspense` for `AgentPanel`):**
  - `dist/assets/index-CewHv7Rz.js` — `272.22 kB` (`86.25 kB` gzip)
  - `dist/assets/AgentPanel-q8hlEEf4.js` — `0.32 kB` (`0.23 kB` gzip)

| Build Mode | Main JS Bundle | AgentPanel Chunk |
| --- | --- | --- |
| Eager `AgentPanel` import | `271.15 kB` (`85.81 kB` gzip) | — |
| `React.lazy` + `Suspense` | `272.22 kB` (`86.25 kB` gzip) | `0.32 kB` (`0.23 kB` gzip) |

## API Response Assumptions (For Task 3 Backend)

- `POST /api/v1/auth/login` → `{ token, user: { name, email, role } }` (or `{ token, role, customer }`)
- `GET /api/v1/hubs` → `{ hubs: [{ _id, name }] }` or array `[{ _id, name }]`
- `GET /api/v1/parcels/my` → `{ parcels: [...] }` or array `[...]` (each with `_id, trackingId, destinationCity, weightKg, serviceType, status, charge`)
- `POST /api/v1/parcels` → `{ parcel: { trackingId, ... } }` or `{ trackingId, ... }`
- `PATCH /api/v1/parcels/:id/cancel` → `{ parcel: { _id, status: 'cancelled', ... } }` or updated parcel object

## DevTools Slow 3G Chunk Capture Instructions

1. Run `npm run build` and `npm run preview` in `frontend/`.
2. Open Chrome DevTools → **Network** tab → set throttling to **Slow 3G**.
3. Log in as an `agent` and navigate to `/agent`.
4. Observe `"Loading agent tools…"` briefly, then capture the separate `AgentPanel-*.js` chunk request in the Network tab.

## Backend Run Instructions

```bash
cd backend
npm install
# Ensure MongoDB is running locally on mongodb://127.0.0.1:27017/swiftparcel
npm start
```

## MongoDB Setup

1. Start your local MongoDB service (`mongod` or MongoDB Compass/Service).
2. Configure `backend/.env` with `MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel`, `JWT_SECRET`, and `PORT=5000`.
3. To create an **agent** account, register normally via `POST /api/v1/auth/register` and then update that user's `role` field to `"agent"` directly in MongoDB.

## Richardson Maturity Model Level 2

SwiftParcel's API achieves **Richardson Maturity Model Level 2** because it exposes distinct resource URIs (`/api/v1/hubs`, `/api/v1/parcels`) rather than a single RPC endpoint, and uses standard HTTP verbs (`GET`, `POST`, `PATCH`) paired with semantically accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`).

## Seed Command (Task 4)

```bash
cd backend
node seed.js
```

- Safely migrates any existing records from `customers`/`hubs`/`parcels` to `Customer`/`Hub`/`Parcel` without deleting data.
- Seeds `Anand Hub` (388001, operational), `Surat Hub` (395003, operational), and `Nadiad Hub` (387001, non-operational) idempotently.

## Cache Response-Time Evidence (Task 5)

| Request | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| Run 1 | _pending_ | _pending_ |
| Run 2 | _pending_ | _pending_ |
| Run 3 | _pending_ | _pending_ |
| **Average** | _pending_ | _pending_ |

_Interpretation: (Add one sentence interpreting actual timings after recording Postman measurements.)_

## Scaling Analysis (Task 5)

Running three backend instances behind a load balancer gives each instance its own independent `node-cache` memory and in-process `EventEmitter`. As a result, a `PATCH /api/v1/hubs/:id` invalidation on one instance leaves stale `hubs:all` cache entries on the other two, and instance-local `parcel-booked` events cannot be observed or retried across instances if a process restarts. To keep services stateless and horizontally scalable, replace in-memory `node-cache` with a shared **Redis** cache and replace in-process `EventEmitter` with a durable **message broker/queue** (e.g., RabbitMQ or Redis/BullMQ).
