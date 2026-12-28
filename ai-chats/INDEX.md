# AI Conversation Evidence — FileSure CIN Checker

This folder (`ai-chats/`) contains the project's **Antigravity conversation evidence** and a **supplementary QA report** prepared for GitHub review, plus guidance for handling separate external **ChatGPT** conversations.

---

## 1. File Classification & Contents

| File | Classification | Scope & Contents |
|---|---|---|
| [`01-filesure-cin-checker-full-development-session.md`](./01-filesure-cin-checker-full-development-session.md) | Original Antigravity development conversation export | **Full user/assistant dialogue** (`34` messages: `15` user prompts, `19` assistant responses) from conversation `b3b93c0e-8dd7-406d-9eea-93ddc62414f3`. Covers official `llms-full.txt` study, architecture plan, Phase 1 scaffolding & security, `.env.local` verification (including initial empty/format catches), Phase 2 backend & FileSure API integration (including initial `401` masked-key catch and `14/14` live retest), Phase 3 search UI, complete Company & LLP dashboard, UI/UX polish pass, README/GitHub/Vercel prep, and footer creator attribution. |
| [`02-initial-browser-qa-subagent.md`](./02-initial-browser-qa-subagent.md) | Original Antigravity initial browser QA subagent export | **Short subagent record** (`2` entries) from child session `6cb29cea-961d-4126-927f-96cc4ed14023`. Contains the programmatic `<SYSTEM_MESSAGE>` task instruction sent by the parent agent and the subagent's completion acknowledgment. |
| [`03-post-polish-visual-qa-subagent.md`](./03-post-polish-visual-qa-subagent.md) | Original Antigravity post-polish QA subagent export | **Short subagent record** (`2` entries) from child session `d66361b8-b827-4515-8ad5-a05111105edb`. Contains the programmatic `<SYSTEM_MESSAGE>` regression-test instruction sent by the parent agent and the subagent's completion acknowledgment. |
| [`04-browser-qa-results-from-parent-session.md`](./04-browser-qa-results-from-parent-session.md) | **Supplementary QA report extracted from the parent conversation** | **Not an original conversation export.** Extracted from the parent session's `transcript_full.jsonl` records (`#292`, `#293`, `#302`) to document the actual functional results, all `5` tested responsive viewports (`1440×900`, `1280×720`, `768×1024`, `390×844`, `375×812`), build/security scan results, and all `9` historical Windows screenshot paths. |

---

## 2. Export Fidelity & Provenance Notes

- **Dialogue preservation:** Historical user prompts, assistant responses, early debugging issues, and intermediate failures inside `01`, `02`, and `03` were preserved without rewriting or deleting legitimate history.
- **Omissions (not verbatim wire dumps):** Readable exports omit internal tool-call payloads, intermediate browser/DOM inspection steps, raw metadata tags, and private model reasoning blocks.
- **Subagent `<SYSTEM_MESSAGE>` wrappers:** Files `02` and `03` contain `<SYSTEM_MESSAGE>` blocks because they are captured task instructions sent programmatically by the parent Antigravity agent to its browser QA subagents — they are **not** messages personally typed by the user, and **not** software defects or failed tests.
- **Supplementary report distinction:** `04-browser-qa-results-from-parent-session.md` is a structured summary extracted from the parent session and must not be treated as an original subagent conversation transcript.
- **Screenshot paths:** All `9` screenshot paths documented in `04` are original local Windows paths captured during testing. The `.png` image files are **not bundled** inside `ai-chats/` unless copied separately by the user.
- **Excluded personal sessions:** `12` other unrelated personal Antigravity conversations on this machine were intentionally **not** read or exported.

---

## 3. Shareable Public Links Status

**Mandatory share-link requirement status: NOT fulfilled by Antigravity alone.**

According to the available session metadata, **Google Antigravity does not generate public shareable HTTPS links** for these local desktop sessions. Conversation IDs (`b3b93c0e-…`, `6cb29cea-…`, `d66361b8-…`) resolve only on the creator's local machine and cannot be opened by external reviewers.

- This is a **platform limitation**, not a project defect.
- **No fake or reconstructed URLs have been created.**

---

## 4. Separate ChatGPT Conversation Evidence (Manual User Decision)

Antigravity cannot access external ChatGPT history, and no ChatGPT transcripts or links are included here.

- If you have separate **FileSure-related ChatGPT conversations**, decide whether they are safe to share publicly before creating any share link.
- **Privacy rule:** If a ChatGPT conversation contains unrelated personal material or sensitive information, do **not** publish its full share link. Instead, keep it private and check with the assignment reviewer whether a privacy-safe original conversation or an accepted excerpt can be submitted.
- Never paste API keys, `.env.local` values, or personal credentials into public share links or Markdown exports.

---

## 5. Documented Expected Limitations (Not Defects)

- No FCIN record exists in FileSure's available `52`-entity sandbox (`50` CINs + `2` LLPINs), so valid-format FCINs return `403 SANDBOX_ONLY`.
- The Freshness tab explicitly identifies sandbox preview counters as **synthetic**.
- The upstream Cars24 address contains `Tower ? B`; the application preserves the upstream value verbatim.
- The mobile dashboard tab bar shows a subtle default scrollbar because tabs scroll horizontally.
- Antigravity does not provide public conversation share links for these recorded sessions.
- Historical screenshot paths documented in `04` point outside the repository.
- Subagent exports (`02` and `03`) are short task/ack records; detailed QA results appear in the parent transcript and `04`.

---

## 6. Security & Privacy Verification

- Every Markdown file in `ai-chats/` is audited against the configured local `.env.local` API key value, `fsk_test_` / `fsk_live_` secret patterns, CSRF tokens, passwords, and unrelated personal conversations.
- Documentation mentions of the key prefix `fsk_test_` or the filename `.env.local` are intentional non-secret references; **zero actual key values, tokens, or `.env.local` contents are included**.
