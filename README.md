# CloudWise

## 1. Project Overview

- **Project name:** CloudWise
- **Student name:** Vaishnavi Gupta
- **Roll number:** 2500320101278
- **Section:** CSE-36
- **Problem chosen:** Problem 2 — CloudWise
- **Summary:** CloudWise compares cloud deployment costs and simulates workload scaling.

CloudWise helps a startup estimate monthly infrastructure costs, select suitable service and deployment models, and understand how elastic scaling affects capacity and cost.

## 2. System Parameters

The simulator uses the following hackathon parameters:

| Parameter | Value |
|---|---:|
| Target utilisation | 70% |
| Minimum instances | 1 |
| Scale-up delay | 1 hour |
| Billing month | 30 days / 720 hours |

Instances required for an hour:

`max(1, ceil(requests_per_second / (instance_capacity × 0.70)))`

A newly requested instance becomes available from the next hour.

**Configuration file:** `[ADD THE ACTUAL CONFIG FILE PATH HERE]`

Rate-card values used by the estimator:

| Resource | Rate |
|---|---:|
| IaaS Small (100 req/s) | ₹4/hour |
| IaaS Medium (200 req/s) | ₹8/hour |
| IaaS Large (400 req/s) | ₹16/hour |
| Reserved IaaS | 40% discount, billed for 720 hours |
| PaaS instance (150 req/s) | ₹6/hour |
| SaaS | ₹150/user/month |
| On-premise | ₹2,40,000 over 36 months + ₹3,000/month |
| Storage | ₹2/GB-month |
| Data transfer out | ₹5/GB |

## 3. Technical Architecture

![CloudWise architecture](docs/architecture.png)

- **Frontend:** Next.js / React application, deployed on Vercel.
- **Backend:** Next.js server-side API routes, deployed as Vercel serverless functions.
- **Database and authentication:** Neon PostgreSQL and Neon Auth.
- **Persistent scenario data:** Neon PostgreSQL (add the scenario table/schema and access policy details once implemented).
- **Storage:** No separate object-storage dependency is currently documented.

The frontend collects workload inputs and calls the estimate API. The backend validates inputs, calculates cost and scaling results, and returns JSON. Neon provides authentication and persistent database capabilities.

## 4. Proof of Zero Cost

The project is intended to use the free tiers of Vercel and Neon. No paid plan or payment card should be required for the hackathon deployment.

**Before submission, verify the billing dashboards and confirm that no paid add-on, paid compute, or card-backed service has been enabled.**

## 5. Scaling to 800 Users

If 800 students use CloudWise at the same time:

1. Vercel serves the frontend through its deployment and CDN infrastructure.
2. API requests are handled by serverless functions, which can scale across concurrent invocations subject to the account's platform limits.
3. Neon provides the PostgreSQL database; database connection pooling should be used to avoid exhausting database connections.
4. The first likely bottleneck is the database connection/query layer if every user triggers repeated reads or writes.
5. Mitigations include indexed scenario lookups, short transactions, connection pooling, input validation, and avoiding unnecessary database calls.

This is an architectural explanation, not a load-test result. Add measured concurrency and latency results only after running a load test.

## 6. Setup and API

### Local setup

```bash
git clone https://github.com/VaishnaviGupta05/cloudwise.git
cd cloudwise
npm install
```

Create `.env.local` using the variable names in `.env.example`. Do not commit secrets.

```bash
npm run dev
```

Open `http://localhost:3000`.

### Environment variables

- `NEON_AUTH_BASE_URL`
- `NEON_AUTH_COOKIE_SECRET`
- `[ADD DATABASE_URL OR OTHER VARIABLES ONLY IF THE APPLICATION USES THEM]`

### API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/estimate` | Accepts workload JSON and returns cost/scaling estimates |
| GET | `/health` | Returns backend health status |

Example health response:

```json
{
  "status": "ok",
  "service": "CloudWise",
  "problem": 2,
  "timestamp": "2026-12-20T00:00:00.000Z"
}
```

Example estimate request (adapt field names to the implemented API schema):

```json
{
  "users": 800,
  "traffic": [20, 15, 10, 8, 5, 5, 10, 20, 35, 50, 60, 70, 75, 80, 85, 90, 95, 80, 65, 50, 40, 30, 25, 20],
  "storageGB": 100,
  "dataOutGB": 250,
  "needsOSControl": false,
  "campusDataOnly": false
}
```

The estimate endpoint should return a JSON object containing the recommendation, compute cost, storage cost, transfer cost, total monthly cost, and hourly scaling results. Replace this description with the exact response schema after testing the live endpoint.

## 7. Important Links

- **Live application:** https://cloudwise-vg.vercel.app
- **Backend health:** https://cloudwise-vg.vercel.app/health
- **GitHub:** https://github.com/VaishnaviGupta05/cloudwise
- **Demo video:** (https://drive.google.com/file/d/1aGpehFJNI6cMbNAxjAF_oMRk2VuoXCN7/view?usp=sharing)
- **Architecture diagram:** `docs/architecture.png`

## 8. Declaration

I declare that this project is my own work. AI tools were used for assistance with planning, debugging, and documentation. All submitted code and project functionality have been reviewed by me.
