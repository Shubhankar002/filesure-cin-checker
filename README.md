# FileSure CIN Checker

A modern, responsive web application for verifying Indian companies and Limited Liability Partnerships (LLPs) using the official **FileSure MCA API** in free **Sandbox Mode**.

Built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**, keeping all API credentials strictly on the server.

---

## 1. Project Overview

**FileSure CIN Checker** lets users search by **CIN**, **LLPIN**, **FCIN**, or **company/brand name** and view structured Ministry of Corporate Affairs (MCA) corporate records in a clean, fintech-grade dashboard — including entity classification, capital structure (or LLP partner contribution), directors/partners, registered charges, paginated filing history, and data freshness status.

## 2. Problem Being Solved

Looking up official Indian company details manually across government portals is slow, inconsistent, and error-prone (for example, company dates use `MM/DD/YYYY` while filing dates use `DD/MM/YYYY`, and LLPs return different fields from registered companies). This app provides:

- Instant client- and server-side validation for **CIN**, **LLPIN**, and **FCIN** identifiers.
- A unified search box that routes exact identifiers directly and searches names via FileSure's resolve endpoint.
- Safe normalization across **Company** and **LLP** data shapes with clear `"Not available"` fallbacks instead of missing/broken fields.
- Strict server-side API key protection so credentials are never leaked to the browser or GitHub.

## 3. Features

- **Smart Search & Validation**
  - Supports `Auto`, `CIN / LLPIN / FCIN`, and `Company Name` modes.
  - Real-time format detection and plain-English error messages (empty input, missing LLPIN hyphen, wrong length, invalid characters, spaces).
  - Optional `State` and `City` location filters for name searches.
  - Shareable URLs (`?cin=...` and `?q=...`) with browser Back/Forward support.
- **Dynamic Sandbox Quick Picks**
  - Loaded directly from `GET /api/sandbox` (never hardcoded).
  - Includes both companies and LLPs, plus an expandable **Browse all 52** filterable drawer.
- **Multi-Candidate Name Resolution**
  - Uses `GET /api/companies/resolve` to display ranked candidates with status, incorporation date, location, and director count.
  - Handles zero-result searches cleanly with sandbox recovery guidance.
- **Complete Company & LLP Details Dashboard**
  - **Overview:** Official name, CIN/LLPIN/FCIN, status, listed/unlisted badge, category, subcategory, class, NIC code, incorporation date & year, AGM/balance sheet dates, ROC/RD info, registered & correspondence addresses with one-click copy, and CIN/name history when available.
  - **Financial / LLP Structure:** Authorised, paid-up, and subscribed capital formatted in Indian Rupees (`₹ Cr` / `₹ L` + `en-IN` full figures) for companies; partner count, designated partners, total obligation of contribution, and main division for LLPs.
  - **Directors / Partners:** Searchable table with DIN copy buttons, roles/designations, appointment dates, and sandbox-filtering notice when applicable.
  - **Charges:** Summary KPIs (Total, Open, Satisfied/Closed, Open Amount sum), status filter tabs, charge holder details, amounts, and creation/modification/satisfaction dates.
  - **Filings History:** On-demand paginated MCA filing metadata with `Form ID`, `Year`, and `Per page` filters. Clearly notes record order and read-only sandbox restrictions.
  - **Data Freshness:** Displays timestamps and clearly labels FileSure's synthetic sandbox freshness preview so it is never misrepresented as live filing totals.
  - **Export & Print:** One-click Copy JSON summary and print-friendly report layout (`Print report`).
- **Zero Paid Calls & Resilient Error Handling**
  - Handles `INVALID_CIN`, `MISSING_QUERY`, `SANDBOX_ONLY` (with one-click recovery buttons), `NOT_FOUND`, `RATE_LIMITED` (`Retry-After`), `SEARCH_UNAVAILABLE`, timeouts, and network failures gracefully.

## 4. Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4
- **Icons:** Lucide React
- **Validation:** Zod v4 + custom MCA identifier validators
- **Security:** `server-only` build guard + Next.js Node.js Route Handlers
- **API:** Official [FileSure API](https://api.filesure.in/llms-full.txt) (free `fsk_test_` sandbox mode)

## 5. Architecture

```mermaid
flowchart LR
    U["Browser UI (React Client)"] -->|"GET /api/*"| R["Next.js Route Handlers (Node.js)"]
    R -->|"Validate + Normalize"| F["src/lib/filesure.ts (server-only)"]
    F -->|"x-api-key from .env.local"| A["https://api.filesure.in"]
    A -->|"{ data, meta }"| F
    F -->|"Clean JSON + X-Request-ID"| U
```

All browser requests go exclusively to local `/api/*` endpoints. The server attaches `x-api-key` from `process.env.FILESURE_API_KEY`, enforces a 15-second timeout, validates every input, and normalizes MCA date and Company/LLP schema differences before responding.

## 6. Project Structure

```text
filesure-cin-checker/
├── .env.example                       # Placeholder env config (safe to commit)
├── .env.local                         # Local secret key (gitignored, never commit)
├── .gitignore
├── eslint.config.mjs
├── next.config.ts                     # Security headers + poweredByHeader: false
├── package.json
├── postcss.config.mjs
├── tsconfig.json
└── src/
    ├── app/
    │   ├── globals.css                # Tailwind v4 tokens, animations, print styles
    │   ├── layout.tsx                 # Root layout + Inter font + metadata
    │   ├── page.tsx                   # Renders CinCheckerWorkspace
    │   └── api/
    │       ├── sandbox/route.ts       # GET /v1/sandbox
    │       └── companies/
    │           ├── resolve/route.ts   # GET /v1/companies/resolve
    │           └── [cin]/
    │               ├── route.ts       # GET /v1/companies/{cin}
    │               ├── filings/route.ts   # GET /v1/companies/{cin}/filings
    │               └── freshness/route.ts # GET /v1/companies/{cin}/freshness
    ├── lib/
    │   ├── env.ts                     # server-only key loader + fsk_test_ guard
    │   ├── filesure.ts                # server-only read-only GET API client
    │   ├── formatters.ts              # MM/DD vs DD/MM dates, INR, bytes, IST
    │   ├── normalize.ts               # Company & LLP normalization
    │   ├── types.ts                   # Raw & normalized TypeScript interfaces
    │   └── validators.ts              # CIN / LLPIN / FCIN + Zod query schemas
    └── components/
        ├── AppHeader.tsx
        ├── CandidateList.tsx
        ├── ChargesTab.tsx
        ├── CinCheckerWorkspace.tsx
        ├── CompanyDashboard.tsx
        ├── DirectorsTab.tsx
        ├── EmptyState.tsx
        ├── ErrorBanner.tsx
        ├── FilingsTab.tsx
        ├── FreshnessTab.tsx
        ├── IdentifierGuide.tsx
        ├── OverviewTab.tsx
        ├── SandboxQuickPicks.tsx
        ├── SearchBar.tsx
        └── SearchSkeleton.tsx
```

## 7. API Integration

Only **five free, read-only `GET` endpoints** from the [official FileSure API docs](https://api.filesure.in/llms-full.txt) are implemented:

| Local Route | Upstream FileSure Endpoint | Purpose |
|---|---|---|
| `GET /api/sandbox` | `GET /v1/sandbox` | Lists the 52 sandbox companies/LLPs and directors |
| `GET /api/companies/resolve` | `GET /v1/companies/resolve` | Searches by company name, brand, or exact identifier |
| `GET /api/companies/[cin]` | `GET /v1/companies/{cin}` | Master data, capital/LLP details, addresses, directors, charges |
| `GET /api/companies/[cin]/filings` | `GET /v1/companies/{cin}/filings` | Paginated filing metadata with `year` & `formId` filters |
| `GET /api/companies/[cin]/freshness` | `GET /v1/companies/{cin}/freshness` | Record freshness timestamps (synthetic preview in sandbox) |

**Explicitly excluded:** Paid/mutating endpoints (`POST /unlock`, `POST /update`, `POST /documents/fetch`, director contact unlock, and all wallet/billing mutation routes) are **never** implemented or called.

## 8. Local Setup Instructions

### Prerequisites
- **Node.js 20+** (tested on Node `v24.19.0`)
- A free FileSure **test API key** (`fsk_test_...`) from the [FileSure Developer Portal](https://api.filesure.in/portal/dashboard/keys)

### Steps
1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd "Filesure CIN Checker"
   ```
2. **Install dependencies**
   ```bash
   npm install
   ```
   *(On Windows PowerShell, if `npm.ps1` is blocked by execution policy, use `npm.cmd install`.)*
3. **Create `.env.local`** from `.env.example`:
   ```bash
   cp .env.example .env.local
   ```
   *(Windows PowerShell: `Copy-Item .env.example .env.local`)*
4. **Paste your free `fsk_test_` key** into `.env.local`:
   ```env
   FILESURE_API_KEY=fsk_test_your_key_here
   FILESURE_API_BASE_URL=https://api.filesure.in
   FILESURE_ALLOW_LIVE_KEY=false
   ```
5. **Run the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## 9. Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `FILESURE_API_KEY` | Yes | — | Server-side FileSure API key. Must start with `fsk_test_` in sandbox mode. **Never prefix with `NEXT_PUBLIC_`.** |
| `FILESURE_API_BASE_URL` | No | `https://api.filesure.in` | Base URL for the FileSure REST API. |
| `FILESURE_ALLOW_LIVE_KEY` | No | `false` | Safety guard. Keep `false` to block `fsk_live_` keys and prevent accidental billing. |

## 10. Testing Instructions

Run automated quality checks:
```bash
npm run lint
npm run typecheck
npm run build
```

Manually verify core scenarios in the UI using the free sandbox key:
- **Sandbox quick-picks:** Click **Cars24**, **Eternal/Zomato**, or **Deloitte Haskins & Sells LLP (`AAB-8737`)**.
- **Company name search (multi-candidate):** Search `oyo` → pick either candidate → click **Back to results**.
- **Company dashboard tabs:** Inspect **Overview**, **Directors**, **Charges** (try `Open` / `Closed` filters), **Filings** (try `Year: 2024`, `Form ID: CHG-1`, and pagination), and **Freshness** (note the synthetic sandbox notice).
- **Invalid identifier handling:** Try `AAB8737` (missing hyphen) or `BAD-CIN` in `Auto` or `CIN / LLPIN / FCIN` mode.
- **Outside sandbox:** Search `U72900MH2020PTC999999` or valid-format FCIN `F07030` → confirm `403 SANDBOX_ONLY` banner with recovery chips.
- **No results:** Search `xyznotarealcompany` → confirm clean empty state.
- **Shareable URL & refresh:** Open `/?cin=U74999HR2015FTC056386` and refresh the page.

## 11. Security Considerations

- `src/lib/env.ts` and `src/lib/filesure.ts` include `import "server-only"`, causing Next.js to fail compilation if accidentally imported into client code.
- `FILESURE_ALLOW_LIVE_KEY=false` enforces a hard server-side block against live keys (`fsk_live_`).
- `.gitignore` excludes `.env`, `.env.local`, and `.env.*.local`, while keeping `.env.example` clean.
- API keys are never logged, printed, or echoed in responses or headers.
- `next.config.ts` sets `poweredByHeader: false` and standard HTTP security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).
- All upstream requests use `AbortController` timeouts (15 seconds) and strict input validation via Zod and regex guards.

## 12. Deploying to Vercel

1. Push this repository to **GitHub** (double-check `.env.local` is NOT included).
2. Sign in to [Vercel](https://vercel.com) → **Add New Project** → import your GitHub repo.
3. Keep the detected **Next.js** framework settings (no custom build command required).
4. Under **Environment Variables**, add:
   - `FILESURE_API_KEY` = your `fsk_test_...` key *(choose Server/All Environments; do NOT expose publicly)*
   - `FILESURE_API_BASE_URL` = `https://api.filesure.in`
   - `FILESURE_ALLOW_LIVE_KEY` = `false`
5. Click **Deploy**. All API calls run automatically via Vercel's server-side Node.js Route Handlers.

## 13. Screenshots

_Screenshots captured during local verification can be placed inside a `docs/screenshots/` folder and linked here:_

- `docs/screenshots/landing-page.png` — Landing page & dynamic sandbox quick picks
- `docs/screenshots/candidate-selection.png` — Multi-candidate search results (`oyo`)
- `docs/screenshots/company-overview.png` — Company dashboard Overview tab
- `docs/screenshots/charges-tab.png` — Charges summary KPIs & table
- `docs/screenshots/filings-tab.png` — Paginated MCA filings with filters
- `docs/screenshots/llp-overview.png` — LLP-adapted dashboard (`AAB-8737`)
- `docs/screenshots/mobile-view.png` — Responsive mobile layout
