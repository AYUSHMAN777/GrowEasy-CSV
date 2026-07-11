# GrowEasy CSV — AI CRM Importer

An AI-powered monorepo for importing arbitrary CRM CSV exports, previewing data locally, and mapping records to a standardized CRM schema using Google Gemini.

Upload any CSV with unknown column names — the app parses it client-side for preview, then sends it to the backend where Gemini intelligently maps fields like name, email, mobile, company, and status without inventing data.

---

## Features

- **Drag-and-drop CSV upload** with file validation (type, size)
- **Local CSV preview** — first 20 rows parsed in the browser with PapaParse
- **TanStack Table** preview with search, sort, pagination, sticky headers, and scroll
- **AI field mapping** via Google Gemini for arbitrary column names
- **CRM results dashboard** with stat cards, colored status/source badges, and export (JSON/CSV)
- **Retry and fallback** for Gemini rate limits and temporary overload (503)
- **Dark mode** with responsive, production-ready UI (shadcn/ui + Tailwind CSS)
- **Clean backend architecture** — controllers, services, routes, middleware, utils

---

## Tech Stack

| Layer | Technologies |
|-------|--------------|
| **Frontend** | Next.js 15, React 19, TypeScript, Tailwind CSS, shadcn/ui, TanStack Table, react-dropzone, PapaParse |
| **Backend** | Node.js, Express 5, TypeScript, Multer, PapaParse, Google Generative AI SDK |
| **Tooling** | npm workspaces, Turborepo, ESLint, Prettier |

---

## Architecture

```mermaid
flowchart TB
  subgraph web [apps/web — Next.js :3000]
    Upload[CSV Upload]
    Preview[Local Preview]
    Results[CRM Dashboard]
  end

  subgraph api [apps/api — Express :4000]
    Parse[CSV Parse + Batch]
    Gemini[Gemini Mapping]
  end

  Upload --> Preview
  Preview -->|Confirm Import| Parse
  Parse --> Gemini
  Gemini --> Results
```

**Import flow**

1. User uploads a CSV → parsed locally for preview (no backend call)
2. User clicks **Confirm Import** → CSV sent to `POST /api/import`
3. Backend parses CSV, splits records into batches of 20
4. Gemini maps each batch to the target CRM schema
5. Frontend displays import stats and mapped CRM records

---

## Project Structure

```
GrowEasy CSV/
├── apps/
│   ├── web/                    # Next.js frontend
│   │   └── src/
│   │       ├── app/            # App Router pages
│   │       ├── components/     # UI, CRM dashboard, upload zone
│   │       ├── lib/            # API client, CSV parse, export
│   │       └── types/          # Shared frontend types
│   │
│   └── api/                    # Express backend
│       └── src/
│           ├── config/         # Environment config
│           ├── controllers/    # HTTP handlers
│           ├── services/       # Import + Gemini logic
│           ├── routes/         # Route definitions
│           ├── middleware/     # Upload, error handling
│           ├── utils/          # Parse, batch, retry, validation
│           └── types/          # CRM + import types
│
├── package.json                # Workspace root
├── turbo.json                  # Turborepo pipelines
├── tsconfig.base.json          # Shared TypeScript config
└── eslint.config.mjs           # Shared ESLint base
```

---

## Prerequisites

- **Node.js** 20 or later
- **npm** 11+ (or compatible package manager)
- **Google Gemini API key** from [Google AI Studio](https://aistudio.google.com/apikey)

---

## Getting Started

### 1. Clone and install

```bash
git clone https://github.com/AYUSHMAN777/GrowEasy-CSV.git
cd groweasy-csv
npm install
```

### 2. Configure environment

**Backend** — copy and edit `apps/api/.env`:

```bash
cp apps/api/.env.example apps/api/.env
```

**Frontend** (optional for local dev) — defaults to `http://localhost:4000`:

```bash
cp apps/web/.env.example apps/web/.env.local
```

### 3. Run locally

From the repository root:

```bash
npm run dev
```

| App | URL |
|-----|-----|
| Frontend | http://localhost:3000 |
| API | http://localhost:4000 |
| Health check | http://localhost:4000/health |

---

## Environment Variables

### Backend (`apps/api/.env`)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORT` | No | `4000` | API server port |
| `NODE_ENV` | No | `development` | Environment mode |
| `CORS_ORIGIN` | Yes (prod) | `http://localhost:3000` | Allowed frontend origin |
| `GEMINI_API_KEY` | Yes | — | Google Gemini API key |
| `GEMINI_MODEL` | No | `gemini-3.5-flash` | Primary Gemini model |
| `GEMINI_FALLBACK_MODEL` | No | `gemini-3.1-flash-lite` | Fallback when primary is overloaded |
| `GEMINI_MAX_RETRIES` | No | `3` | Retry attempts for transient errors |
| `GEMINI_RETRY_DELAY_MS` | No | `1500` | Base delay between retries (ms) |
| `GEMINI_BATCH_DELAY_MS` | No | `500` | Delay between batch requests (ms) |

### Frontend (`apps/web/.env.local`)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NEXT_PUBLIC_API_URL` | No | `http://localhost:4000` | Backend API base URL |

> **Note:** Restart the API after changing `.env`. The API loads env from `apps/api/.env` regardless of where `npm run dev` is run from.

---

## Scripts

Run from the **repository root**:

| Command | Description |
|---------|-------------|
| `npm run dev` | Start frontend and API in parallel (Turborepo) |
| `npm run build` | Build both apps for production |
| `npm run lint` | Lint all workspaces |
| `npm run format` | Format code with Prettier |
| `npm run format:check` | Check formatting (CI-friendly) |

Run individually:

```bash
npm run dev --workspace=@groweasy/web
npm run dev --workspace=@groweasy/api
```

---

## API Reference

### `GET /health`

Health check endpoint.

**Response**

```json
{ "status": "ok" }
```

### `POST /api/import`

Upload a CSV file for parsing and AI-powered CRM mapping.

**Request**

- Content-Type: `multipart/form-data`
- Field name: `file`
- Max file size: 10 MB
- Accepted type: `.csv`

**Response** `200 OK`

```json
{
  "filename": "leads.csv",
  "totalRecords": 100,
  "imported": 85,
  "skipped": 10,
  "failedRecords": 5,
  "processingTimeMs": 12400,
  "leads": [
    {
      "name": "Alice",
      "email": "alice@example.com",
      "mobile_without_country_code": "9876543210",
      "company": "Acme Inc",
      "crm_status": "GOOD_LEAD_FOLLOW_UP",
      "data_source": "leads_on_demand"
    }
  ]
}
```

**Error responses**

| Status | Meaning |
|--------|---------|
| `400` | Invalid file, empty CSV, or parse error |
| `502` | Gemini mapping failed |
| `503` | Gemini API key not configured, or Gemini temporarily overloaded |

---

## Target CRM Schema

Gemini maps arbitrary CSV columns to these fields:

| Field | Description |
|-------|-------------|
| `created_at` | Record creation date |
| `name` | Contact / lead name |
| `email` | Primary email |
| `country_code` | Phone country code |
| `mobile_without_country_code` | Primary mobile number |
| `company` | Company name |
| `city`, `state`, `country` | Location fields |
| `lead_owner` | Assigned owner |
| `crm_status` | Lead status (see allowed values) |
| `crm_note` | Notes (extra emails/phones appended here) |
| `data_source` | Lead source (see allowed values) |
| `possession_time` | Possession / handover time |
| `description` | Additional description |

**Allowed `crm_status` values:** `GOOD_LEAD_FOLLOW_UP`, `DID_NOT_CONNECT`, `BAD_LEAD`, `SALE_DONE`

**Allowed `data_source` values:** `leads_on_demand`, `meridian_tower`, `eden_park`, `varah_swamy`, `sarjapur_plots`

Records without email or mobile are skipped. The AI never invents data — only extracts what is present in the CSV.

---

## Deployment

Deploy the frontend and backend as **separate services**:

| App | Recommended platform |
|-----|---------------------|
| `apps/web` | [Vercel](https://vercel.com) |
| `apps/api` | [Railway](https://railway.app) or [Render](https://render.com) |

**Production checklist**

1. Set `GEMINI_API_KEY` on the API host (never expose in frontend)
2. Set `CORS_ORIGIN` to your production frontend URL
3. Set `NEXT_PUBLIC_API_URL` to your production API URL
4. Set `NODE_ENV=production` on the API
5. Verify `GET /health` and a test import end-to-end

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| `503` — Gemini API key not configured | Add `GEMINI_API_KEY` to `apps/api/.env` and restart the API |
| `502` — model not found | Use `gemini-3.5-flash` or `gemini-3.1-flash-lite` in `GEMINI_MODEL` |
| `502` — high demand / overloaded | Wait and retry; the API auto-retries and falls back to `GEMINI_FALLBACK_MODEL` |
| CORS errors in browser | Ensure `CORS_ORIGIN` matches your frontend URL exactly |
| Frontend can't reach API | Check `NEXT_PUBLIC_API_URL` and that the API is running |
| Env changes not picked up | Restart the API (`tsx watch` does not reload `.env` changes) |

---

## License

Private — all rights reserved.
