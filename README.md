# HMI Monitoring Platform (Multi-Tenant)

Node.js/TypeScript + Express + MongoDB backend for multi-tenant HMI telemetry. One MongoDB database, multiple collections; every record is tagged with `tenantId` (and `hmiId` for measurements). Devices use API keys, users use JWTs.

## Stack
- Node.js + TypeScript + Express
- MongoDB (single DB, collections: tenants, users, hmis, inverter_readings, grid_readings, generator_readings)
- Mongoose ODM

## Project layout
- `src/app.ts` / `src/server.ts` – app bootstrap and server start
- `src/config` – env + DB connection
- `src/controllers` / `src/routes` – HTTP handlers and route wiring
- `src/services` / `src/repositories` – business logic and data access
- `src/models` – Mongoose schemas
- `src/middlewares` – auth, tenant context, error handler, validation
- `src/utils` / `src/errors` / `src/logger` – helpers, error classes, logger

## Setup
1) Install deps: `npm install`
2) Env vars (in `.env` or shell):
   - `MONGO_URI` (e.g., `mongodb://localhost:27017/hmi_monitoring`)
   - `JWT_SECRET`
   - `PORT` (default 3000)
   - `LOG_LEVEL` (default `info`)
   - `HMI_API_KEY_HEADER` (default `x-hmi-api-key`)
3) Run dev: `npm run dev` (tsx watch)  
   Build: `npm run build`  
   Start built: `npm start`
4) Health: `GET /api/health`

## Domain
- **Tenant**: customer/site. Owns users and HMIs. All data tagged with `tenantId`.
- **HMI**: device entry with API key, linked to a tenant. All readings tagged with `hmiId` + `tenantId`.
- **User**: portal account (roles: admin/viewer). Users can belong to multiple tenants (`tenantIds`). JWT carries `tenantIds` and `tenantId` (first).

## Auth
- Users: JWT in `Authorization: Bearer <token>`
- HMIs: API key in `x-hmi-api-key` (or your `HMI_API_KEY_HEADER`)

## Frontend guide (requests, responses, errors)
- Always send `Authorization: Bearer <jwt>` on portal calls. Tenant is taken from the token; some routes also accept `tenantId` in body/query if needed.
- Success: `{ "success": true, "message"?: string, "data": ... }`
- Error: `{ "success": false, "message": "<reason>", "data": <details> }`
  - `Invalid token` / `Missing Authorization header`: bad/missing JWT.
  - `Tenant context missing`: no tenant provided (in token or body/query) for a tenant-scoped route.
  - `Forbidden` / `Admin role required`: caller’s role not allowed.
  - `Invalid request body`: Zod validation failed; see `data` for field errors.
  - `... not found`: resource doesn’t exist or isn’t linked to the caller.

## API (base: `/api`)

### Health
- `GET /api/health`  
  - Response `200`: `{ "status": "ok" }`

### Tenants (JWT; create/assign require admin)
- `GET /api/tenants` — returns only tenants linked to the caller (via user.tenantIds)  
  - Headers: `Authorization: Bearer <jwt>`  
  - Response `200`: `{ "success": true, "data": [ {tenant}, ... ] }`
```http
GET /api/tenants
Authorization: Bearer <jwt>
```

- `POST /api/tenants` — admin-only; creates tenant and links caller to it  
  - Headers: `Authorization: Bearer <jwt>`  
  - Body: `{ "name": "Tenant A", "code": "TENANT_A" }`  
  - Response `201`: `{ "success": true, "data": {tenant} }`
```http
POST /api/tenants
Authorization: Bearer <jwt>
Content-Type: application/json
{
  "name": "Tenant A",
  "code": "TENANT_A"
}
```

- `GET /api/tenants/:id` — only if tenant is linked to caller  
  - Headers: `Authorization: Bearer <jwt>`  
  - Response `200`: `{ "success": true, "data": {tenant} }`
```http
GET /api/tenants/640...
Authorization: Bearer <jwt>
```

- `PUT /api/tenants/:id/users` — admin-only; attaches a user to a tenant  
  - Headers: `Authorization: Bearer <jwt>`  
  - Body: `{ "userId": "<user-id>" }`  
  - Response `200`: `{ "success": true, "data": true, "message": "User assigned to tenant" }`
```http
PUT /api/tenants/640.../users
Authorization: Bearer <jwt>
Content-Type: application/json
{ "userId": "641..." }
```

### Auth / Users
- `POST /api/auth/login` — login  
  - Body: `{ "email": "admin@a.com", "password": "Password123" }`  
  - Response `200` with token + user
```http
POST /api/auth/login
Content-Type: application/json
{ "email": "admin@a.com", "password": "Password123" }
```

- `POST /api/auth/register` — public signup (optional `tenantId`, defaults role to viewer if not provided)  
  - Body: `{ "email": "user@a.com", "password": "Pass123!", "tenantId": "<optional>", "role": "viewer" }`
  - Response `201` with user
```http
POST /api/auth/register
Content-Type: application/json
{ "email": "user@a.com", "password": "Pass123!", "tenantId": "<optional>", "role": "viewer" }
```

- `POST /api/users` — create user (admin, JWT)  
  - Headers: `Authorization: Bearer <jwt>`  
  - Body: `{ "email": "...", "password": "...", "role": "admin|viewer" }`  
  - Response `201` with user
```http
POST /api/users
Authorization: Bearer <jwt>
Content-Type: application/json
{ "email": "user@a.com", "password": "Pass123!", "role": "viewer" }
```

- `PUT /api/users/:id` — update user (admin, JWT)  
  - Headers: `Authorization: Bearer <jwt>`  
  - Body: any of `{ "email": "...", "password": "...", "role": "admin|viewer", "tenantId": "<optional to add>" }`  
  - Response `200` with user
```http
PUT /api/users/641...
Authorization: Bearer <jwt>
Content-Type: application/json
{ "role": "admin", "tenantId": "640..." }
```

### HMIs (portal, JWT)
- Headers: `Authorization: Bearer <jwt>`
- `GET /api/hmis` — list HMIs for tenant(s)  
  - Response `200`: `{ "success": true, "data": [ {hmi}, ... ] }`
```http
GET /api/hmis
Authorization: Bearer <jwt>
```

- `POST /api/hmis` — register HMI  
  - Body: `{ "name": "HMI 1", "apiKey": "HMI_KEY_1", "location": "Plant A", "tenantId": "<optional if not in JWT>" }`  
  - Response `201`: `{ "success": true, "data": {hmi} }`
```http
POST /api/hmis
Authorization: Bearer <jwt>
Content-Type: application/json
{
  "name": "HMI 1",
  "apiKey": "HMI_KEY_1",
  "location": "Plant A",
  "tenantId": "640..."   // optional if not in JWT
}
```

- `GET /api/hmis/:id` — get HMI by id  
  - Response `200`: `{ "success": true, "data": {hmi} }`

### Measurements ingestion (device, API key)
- Headers: `x-hmi-api-key: <HMI_API_KEY>`
- `POST /api/hmi/data` — ingest readings  
  - Body:
    ```json
    {
      "timestamp": "2025-12-04T13:20:55Z",
      "inverter": { "power": 1200, "voltage": 230 },
      "grid": { "voltage": 228, "frequency": 50 },
      "generator": { "power": 800 }
    }
    ```
  - Response `201`: `{ "success": true, "message": "Data ingested", "data": true }`
  - Stored with `tenantId` + `hmiId`
```http
POST /api/hmi/data
x-hmi-api-key: HMI_KEY_1
Content-Type: application/json
{
  "timestamp": "2025-12-04T13:20:55Z",
  "inverter": { "power": 1200, "voltage": 230 },
  "grid": { "voltage": 228, "frequency": 50 },
  "generator": { "power": 800 }
}
```

### Measurements queries (portal, JWT)
- Headers: `Authorization: Bearer <jwt>`
- `GET /api/measurements/inverter?hmiId=<id>&limit=<n>`  
  - Response `200`: `{ "success": true, "data": [ {reading}, ... ] }`
- `GET /api/measurements/grid?hmiId=<id>&limit=<n>`  
  - Response `200`: `{ "success": true, "data": [ {reading}, ... ] }`
- `GET /api/measurements/generator?hmiId=<id>&limit=<n>`  
  - Response `200`: `{ "success": true, "data": [ {reading}, ... ] }`
```http
GET /api/measurements/inverter?hmiId=<hmiId>&limit=50
Authorization: Bearer <jwt>
```

## Typical flow
1) Admin creates tenant (`POST /api/tenants`) – caller is linked to tenant
2) Admin (or seeded) logs in (`POST /api/auth/login`) → get JWT
3) Admin creates users (`POST /api/users`) and/or assigns users to tenant (`PUT /api/tenants/:id/users`)
4) Admin registers HMI (`POST /api/hmis`) → get `apiKey`
5) Device ingests with API key (`POST /api/hmi/data`)
6) Users view data with JWT (`GET /api/measurements/*`)

## Response shape
- Success: `{ "success": true, "message"?: string, "data": ... }`
- Error: `{ "success": false, "message": "...", "data": details }`

