# Frontend Integration Guide – HMI Monitoring Platform

## Aim
Build a multi-tenant HMI monitoring portal where:
- Each customer (tenant) sees only their own HMIs and measurements.
- Devices post data via API keys; users authenticate via JWT.
- Users can belong to multiple tenants; admin users create/assign tenants and manage HMIs/users.
- Dashboards surface inverter/grid/generator metrics with IoT-friendly visuals and animations.

## Quick Auth & Headers
- Portal calls: `Authorization: Bearer <jwt>`
- Device ingest: `x-hmi-api-key: <HMI_API_KEY>`
- Success: `{ "success": true, "message"?: string, "data": ... }`
- Error: `{ "success": false, "message": "<reason>", "data": <details> }`
  - `Invalid token` / `Missing Authorization header`: bad/missing JWT.
  - `Tenant context missing`: no tenant provided (in token or body/query) for a tenant-scoped route.
  - `Forbidden` / `Admin role required`: caller’s role not allowed.
  - `Invalid request body`: Zod validation failed; see `data` for field errors.
  - `... not found`: resource doesn’t exist or isn’t linked to the caller.

## Key Endpoints (base `/api`)

### Tenants (JWT; create/assign = admin)
```http
GET /tenants
Authorization: Bearer <jwt>
// Returns only tenants linked to the caller
```
```http
POST /tenants   // admin
Authorization: Bearer <jwt>
Content-Type: application/json
{
  "name": "Tenant A",
  "code": "TENANT_A"
}
// Caller is linked to the new tenant
```
```http
GET /tenants/:id
Authorization: Bearer <jwt>
// Only if tenant is linked to caller
```
```http
PUT /tenants/:id/users   // admin
Authorization: Bearer <jwt>
Content-Type: application/json
{ "userId": "<user-id>" }
// Attaches user to tenant and tenant to user
```

### Auth / Users
```http
POST /auth/login
Content-Type: application/json
{ "email": "admin@a.com", "password": "Password123" }
// Returns token + user
```
```http
POST /auth/register   // public (optional tenantId)
Content-Type: application/json
{ "email": "user@a.com", "password": "Pass123!", "tenantId": "<optional>", "role": "viewer" }
```
```http
POST /users   // admin, JWT
Authorization: Bearer <jwt>
Content-Type: application/json
{ "email": "user@a.com", "password": "Pass123!", "role": "viewer" }
```
```http
PUT /users/:id   // admin, JWT
Authorization: Bearer <jwt>
Content-Type: application/json
{ "email": "...", "password": "...", "role": "admin|viewer", "tenantId": "<optional to add>" }
```

### HMIs (portal, JWT)
```http
GET /hmis
Authorization: Bearer <jwt>
// Lists HMIs for tenant(s)
```
```http
POST /hmis
Authorization: Bearer <jwt>
Content-Type: application/json
{
  "name": "HMI 1",
  "apiKey": "HMI_KEY_1",
  "location": "Plant A",
  "tenantId": "640..."   // optional if not in JWT
}
```
```http
GET /hmis/:id
Authorization: Bearer <jwt>
// HMI detail
```

### Measurements ingestion (device, API key)
```http
POST /hmi/data
x-hmi-api-key: HMI_KEY_1
Content-Type: application/json
{
  "timestamp": "2025-12-04T13:20:55Z",
  "inverter": { "power": 1200, "voltage": 230 },
  "grid": { "voltage": 228, "frequency": 50 },
  "generator": { "power": 800 }
}
// Stores with tenantId + hmiId
```

### Measurements queries (portal, JWT)
```http
GET /measurements/inverter?hmiId=<hmiId>&limit=50
Authorization: Bearer <jwt>
```
```http
GET /measurements/grid?hmiId=<hmiId>&limit=50
Authorization: Bearer <jwt>
```
```http
GET /measurements/generator?hmiId=<hmiId>&limit=50
Authorization: Bearer <jwt>
```

## Typical Flow
1) Admin logs in → gets JWT.
2) Admin creates tenant → caller linked to tenant.
3) Admin creates users and/or assigns users to tenant.
4) Admin registers HMI → gets apiKey → provision device.
5) Device ingests via `/hmi/data` with API key.
6) Users view data via `/measurements/*` with JWT.

## Frontend UX/Design Notes (IoT flavor)
- Layout: header (tenant switcher, user menu), sidebar (Tenants, Users, HMIs, Dashboards).
- Tenants: list + detail; create (admin); assign user (admin).
- Users: list/create/update (admin).
- HMIs: list/create/show API key; link to dashboards filtered by hmiId.
- Dashboards: tabs for Inverter/Grid/Generator; time-series charts (power/voltage/current/frequency), latest snapshot cards, filters (hmiId, limit, optional date ranges).
- Styling: dark/neutral base with accent; subtle grid/schematic background; clear typography (e.g., Inter/Manrope); status chips for device health.
- Motion: smooth tab/chart transitions, skeletons/placeholders during loading, gentle hover/press states; avoid heavy animations that obscure data.

