# FileSure CIN Checker — Final Browser QA & Regression Report

> **Classification:** Supplementary QA report extracted from the parent Antigravity development conversation. This is not an original subagent conversation export.

- **Parent Conversation ID:** `b3b93c0e-8dd7-406d-9eea-93ddc62414f3`
- **Source Records Inspected:** `transcript_full.jsonl` (parent session records `#292`, `#293`, and `#302` from the post-polish QA pass, plus historical reference to initial QA records `#234` and `#235`)
- **Timestamp of Final Post-Polish QA Run:** `28 Dec 2026, 08:08 pm IST` (`2026-12-28T14:38:05Z` / `2026-12-28T14:38:20Z`)
- **Tested Local URL:** `http://127.0.0.1:3000` (production build via `next start`)
- **Related Short Subagent Record:** [`03-post-polish-visual-qa-subagent.md`](./03-post-polish-visual-qa-subagent.md) (`d66361b8-b827-4515-8ad5-a05111105edb`)
- **Public Share Link:** Not supported by Google Antigravity (platform limitation, not a project defect)

---

## 1. Functional Verification (Post-Polish Regression Pass)

| Check | Reported Outcome | Documented Details |
|---|---|---|
| **Landing page (`1440×900`)** | PASS | HTTP `200`; loaded `"52 available"` dynamic sandbox quick picks (`"Browse all 52"` + 6 featured entity cards), balanced 2-line headline (`"Verify Indian companies & LLPs in seconds"`), single-line eyebrow badge (`"FileSure MCA API · Free Sandbox"`), clean search bar |
| **Company name search (`oyo`)** | PASS | Marketing hero collapsed cleanly; `2` matching candidates rendered above the fold: `OYO HOTELS AND HOMES PRIVATE LIMITED` (`U74900GJ2015PTC107035`) and `ORAVEL STAYS LIMITED` (`U63090GJ2012PLC107088`) |
| **Cars24 company overview (`?cin=U74999HR2015FTC056386`)** | PASS | `CARS24 SERVICES PRIVATE LIMITED` loaded with compact inline search bar, single `"New search"` header button (`count = 1`, no duplicate), non-redundant KPI strip (`Paid-Up Capital ₹18.53 Cr`, `Listing Status Unlisted`, `Class of Company Private`, `Incorporation Year 2015`), and `Capital Structure (INR)` cards (`Authorised ₹20 Cr`, `Paid-Up ₹18.53 Cr`, `Subscribed ₹18.53 Cr`) above the fold (`y = 480.8px`). Clicking Copy CIN showed green checkmark feedback |
| **Directors tab (`CARS24`)** | PASS | `"Showing 3 of 3 returned records"`: `HARSH NANGALIA` (DIN `00006486`), `MEHUL AGRAWAL` (DIN `05341082`), `VIKRAM CHOPRA` (DIN `05221419`), each with copyable DIN buttons |
| **Charges tab (`CARS24`)** | PASS | 4 KPIs verified: `Total Charges: 25`, `Open Charges: 1`, `Satisfied / Closed: 24`, `Open Amount (Sum): ₹497 Cr`. Clicking `Open (1)` filtered to 1 row (`CATALYST TRUSTEESHIP LIMITED`, Charge ID `100672412`, `₹497 Cr`); clicking `All (25)` restored all 25 rows |
| **Filings tab (`CARS24`)** | PASS | `672 total filings`, `25` populated rows per page (`Page 1 of 27`), no stuck skeleton state, functional pagination (`Next` → `Page 2 of 27`) |
| **LLP dashboard (`?cin=AAB-8737`)** | PASS | `DELOITTE HASKINS & SELLS LLP` displayed `Total Contribution: ₹6.58 Cr`, `Total Partners: 143`, `Designated Partners: 3`, `Incorporation Year: 2013`, and `LLP Structure & Contribution` cards above the fold (`y = 480.8px`) |
| **Invalid LLPIN (`AAB8737`)** | PASS | Displayed inline validation error and `INVALID_CIN` alert: `"Missing hyphen in LLPIN. Did you mean AAB-8737?"` with no fake success |
| **Non-sandbox CIN (`U72900MH2020PTC999999`)** | PASS | Returned expected `HTTP 403` from `/api/companies/U72900MH2020PTC999999` and rendered amber `SANDBOX_ONLY` alert banner (`"Outside Sandbox Allowlist"`) with 6 sandbox recovery buttons (`Cars24`, `Flipkart`, `Razorpay`, `Meesho`, `Lenskart`, `Unacademy`) and `Dismiss` |

*(Initial pre-polish QA session [`02-initial-browser-qa-subagent.md`](./02-initial-browser-qa-subagent.md) also recorded the Freshness tab rendering the amber `"Sandbox Freshness Preview (Synthetic)"` notice cleanly alongside `"Data Freshness & Sync Status"`, and `117` returned partners on Deloitte LLP's `Partners 117` tab.)*

---

## 2. Responsive Verification (All 5 Tested Viewports)

| Viewport | Device Class | Reported Result | Documented Width Measurements |
|---|---|---|---|
| **1440×900** | Desktop | Zero page-level horizontal overflow | Landing `html`/`body` width `1424.8px` |
| **1280×720** | Laptop | Zero page-level horizontal overflow | Landing `html` width `1264.8px`; Company dashboard `html` width `1264.8px` |
| **768×1024** | Tablet | Zero page-level horizontal overflow | Landing `html` width `752.8px`; Company dashboard `html` width `752.8px` |
| **390×844** | Mobile | Zero page-level horizontal overflow | Landing `maxRight = 359.2px`; single-line hero badge (`26.1px` height); Company dashboard `html`/`body`/`main` width `375.2px`, mobile `"New search"` button visible, tabs scroll horizontally inside their container |
| **375×812** | Small Mobile | Zero page-level horizontal overflow | Landing `maxRight = 344px`, `html`/`body` width `360px` |

---

## 3. Build, Runtime & Security Verification (Reported Results)

| Check | Reported Result |
|---|---|
| **ESLint (`npm.cmd run lint`)** | **PASS** — 0 errors, 0 warnings |
| **TypeScript (`npm.cmd run typecheck`)** | **PASS** — `tsc --noEmit`, 0 errors |
| **Production build (`npm.cmd run build`)** | **PASS** — Next.js `16.5.3` Turbopack |
| **Client bundle secret scan (`.next/static`)** | **0 reported leaks** (`BUNDLE_LEAKS=0`) |
| **Paid API endpoint reference scan (`src/lib/filesure.ts`, `src/app/api/`)** | **0 reported references** (`PAID_API_REFS=0`) |
| **Browser console errors** | **0 reported** |
| **Hydration warnings** | **0 reported** |
| **Unexpected HTTP errors** | **0 reported** *(the single `HTTP 403` was the intentional non-sandbox `SANDBOX_ONLY` test)* |

---

## 4. Documented Screenshot Evidence (Historical Local Paths)

> **Important:** The paths below are the **original Windows machine locations** recorded in the parent transcript. The `.png` image files are **not** bundled inside `ai-chats/`. No replacement paths were invented and no fake screenshots were generated.

1. **Landing page desktop (`1440×900`):** `step_2_shot_1.png` — `C:\Users\Shubhankar Kumar\.gemini\antigravity\brain\d66361b8-b827-4515-8ad5-a05111105edb\browser_sandbox\screenshots\step_2_shot_1.png`
2. **Search candidate results (`1440×900`):** `step_4_shot_1.png` — `C:\Users\Shubhankar Kumar\.gemini\antigravity\brain\d66361b8-b827-4515-8ad5-a05111105edb\browser_sandbox\screenshots\step_4_shot_1.png`
3. **Company overview (`1440×900`):** `step_6_shot_1.png` — `C:\Users\Shubhankar Kumar\.gemini\antigravity\brain\d66361b8-b827-4515-8ad5-a05111105edb\browser_sandbox\screenshots\step_6_shot_1.png`
4. **Directors tab (`1440×900`):** `step_8_shot_1.png` — `C:\Users\Shubhankar Kumar\.gemini\antigravity\brain\d66361b8-b827-4515-8ad5-a05111105edb\browser_sandbox\screenshots\step_8_shot_1.png`
5. **Charges tab (`1440×900`):** `step_12_shot_1.png` — `C:\Users\Shubhankar Kumar\.gemini\antigravity\brain\d66361b8-b827-4515-8ad5-a05111105edb\browser_sandbox\screenshots\step_12_shot_1.png`
6. **Filings tab (`1440×900`):** `step_14_shot_1.png` — `C:\Users\Shubhankar Kumar\.gemini\antigravity\brain\d66361b8-b827-4515-8ad5-a05111105edb\browser_sandbox\screenshots\step_14_shot_1.png`
7. **LLP dashboard (`1440×900`):** `step_16_shot_1.png` — `C:\Users\Shubhankar Kumar\.gemini\antigravity\brain\d66361b8-b827-4515-8ad5-a05111105edb\browser_sandbox\screenshots\step_16_shot_1.png`
8. **Mobile landing page (`390×844`):** `step_18_shot_1.png` — `C:\Users\Shubhankar Kumar\.gemini\antigravity\brain\d66361b8-b827-4515-8ad5-a05111105edb\browser_sandbox\screenshots\step_18_shot_1.png`
9. **Mobile company dashboard (`390×844`):** `step_22_shot_1.png` — `C:\Users\Shubhankar Kumar\.gemini\antigravity\brain\d66361b8-b827-4515-8ad5-a05111105edb\browser_sandbox\screenshots\step_22_shot_1.png`

*Host-observed evidence pointer recorded in `BROWSER_HOST_FACTS` (record `#292`):*
- `final_step_26.png` — `C:/Users/Shubhankar Kumar/.gemini/antigravity/brain/b3b93c0e-8dd7-406d-9eea-93ddc62414f3/browser_evidence/d66361b8-b827-4515-8ad5-a05111105edb/final_step_26.png`

---

## 5. Expected Sandbox, Data & Platform Limitations (Not Defects)

- No FCIN record exists in FileSure's available 52-entity sandbox (`50` CINs + `2` LLPINs), so a valid-format FCIN returns `403 SANDBOX_ONLY` by design.
- The Freshness tab explicitly labels sandbox preview counters as **synthetic** so they are not misrepresented as actual filing counts.
- Cars24's upstream MCA registered address contains `Tower ? B`; the application preserves the upstream value verbatim rather than silently altering official source text.
- On Windows WebView mobile, the horizontally scrollable dashboard tab bar displays a subtle default browser scrollbar.
- Google Antigravity does not provide public HTTPS shareable links for these local desktop sessions.
- The subagent exports (`02` and `03`) are short child-agent records containing programmatic `<SYSTEM_MESSAGE>` task instructions, not user-typed prompts.
- Screenshots remain at their historical local machine paths and are not bundled inside `ai-chats/`.
