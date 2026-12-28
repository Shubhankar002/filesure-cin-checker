# FileSure CIN Checker — Post-Polish Multi-Viewport QA Session

- **Platform:** Google Antigravity (child browser QA subagent session)
- **Subagent Conversation ID:** `d66361b8-b827-4515-8ad5-a05111105edb`
- **Parent Conversation ID:** `b3b93c0e-8dd7-406d-9eea-93ddc62414f3`
- **Source log:** `transcript_full.jsonl` (short child-agent export; intermediate browser/DOM tool steps omitted)
- **Public share link:** Not supported by Google Antigravity (local session only — platform limitation, not a project defect)
- **Role:** Automated browser verification after UI/UX polish across 1440px, 1280px, 768px, 390px, and 375px viewports, including copy feedback, filters, pagination, invalid IDs, and SANDBOX_ONLY handling.
- **Provenance note:** The `<SYSTEM_MESSAGE>` block below is a captured parent-agent task instruction sent programmatically from conversation `b3b93c0e-8dd7-406d-9eea-93ddc62414f3` to this browser QA subagent — it was not personally typed by the user and is not a software defect, failed test, or security issue. The detailed findings returned to the parent session are documented in [`04-browser-qa-results-from-parent-session.md`](./04-browser-qa-results-from-parent-session.md).

---

## 1. Parent Agent Task Prompt
*28 Dec 2026, 08:00:27 pm IST*

The following is a <SYSTEM_MESSAGE> not actually sent by the user. It is provided by the system as important information to pay attention to.

<SYSTEM_MESSAGE>
[Message] timestamp=2026-12-28T14:30:27Z sender=b3b93c0e-8dd7-406d-9eea-93ddc62414f3 priority=MESSAGE_PRIORITY_HIGH content=Open http://127.0.0.1:3000 in the browser and execute the final comprehensive UI/UX, functional, and multi-viewport regression test for FileSure CIN Checker.

Capture these EXACT 9 screenshots (wait until all data finishes loading before each screenshot!):
1. **Landing page desktop (1440x900):** Wait for all 52 sandbox quick picks to load. Verify balanced headline, crisp eyebrow badge, clean search bar, quick-pick cards. Take screenshot.
2. **Search candidate results (1440x900):** Type "oyo" and press Enter. Confirm marketing hero collapses and both matching candidates appear clearly above the fold. Take screenshot.
3. **Company overview (1440x900):** Click Cars24 (or navigate to http://127.0.0.1:3000/?cin=U74999HR2015FTC056386). Verify compact inline search bar, NO duplicate "New search" button, non-redundant KPI strip (Paid-Up Capital, Listing Status, Class of Company, Incorporation Year), AND Capital Structure cards visible clearly above the fold. Click the Copy CIN button and verify checkmark feedback. Take screenshot.
4. **Directors tab (1440x900):** Click the Directors tab, confirm 3 directors render cleanly with copyable DIN buttons. Take screenshot.
5. **Charges tab (1440x900):** Click the Charges tab, confirm 4 KPIs (Total 25, Open 1, Closed 24, Open Amount ₹497 Cr), test clicking "Open (1)" filter and back to "All (25)". Take screenshot.
6. **Filings tab (1440x900):** Click the Filings tab, wait for rows to finish loading (NOT the skeleton!). Confirm 672 total filings and pagination. Take screenshot.
7. **LLP dashboard (1440x900):** Navigate to http://127.0.0.1:3000/?cin=AAB-8737. Verify Deloitte Haskins & Sells LLP dashboard shows Contribution (₹6.58 Cr), Total Partners (143), Designated Partners (3), Incorporation Year (2013), and LLP Structure section above the fold. Take screenshot.
8. **Mobile landing page (390x844):** Resize to 390x844, go to http://127.0.0.1:3000, confirm crisp single-line hero badge, clean placeholder, no horizontal overflow. Also check 375x812 width for overflow (document.documentElement.scrollWidth <= window.innerWidth). Take mobile landing screenshot at 390x844.
9. **Mobile company dashboard (390x844):** Navigate to http://127.0.0.1:3000/?cin=U74999HR2015FTC056386 at 390x844. Verify mobile "New search" button is present, tabs scroll horizontally cleanly, no page-level horizontal overflow. Take screenshot.

Also verify briefly (no extra screenshot needed):
- Laptop (1280x720) & Tablet (768x1024): No horizontal overflow on landing or company dashboard.
- Invalid ID test ("AAB8737"): Shows inline error mentioning missing hyphen / "AAB-8737" without fake success.
- Non-sandbox CIN test ("U72900MH2020PTC999999"): Shows amber SANDBOX_ONLY banner with recovery buttons.
- Report any console errors, hydration warnings, or unexpected HTTP errors.

Reply with exact verified results and list all 9 saved screenshot file paths.
</SYSTEM_MESSAGE>

---

## 2. Subagent Report
*28 Dec 2026, 08:08:05 pm IST*

Regression test completed and reported to caller `b3b93c0e-8dd7-406d-9eea-93ddc62414f3`.

---
