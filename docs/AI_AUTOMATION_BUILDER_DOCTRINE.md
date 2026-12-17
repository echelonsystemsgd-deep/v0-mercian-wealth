# Mercian Wealth — AI Automation Builder Doctrine (Campus Transition v2)

> **Source:** AI Automation Campus — Professor's 4 Core Transition Lessons (Ingested & Verified 2026-12-17)
> **Purpose:** Permanent engineering, architecture, and client-delivery doctrine for Mercian Wealth. Every internal automation and client system we design, pitch, and deploy must follow these principles.

---

## 1. Identity & Philosophy: Builders, Not Prompters
- **Understand vs Copy:** Never build fragile "copy the tutorial" click-throughs that break when a platform moves a button. Engineer from first principles (Triggers, Nodes, APIs, Auth, JSON, Logic Gates, Failure Paths) so we can adapt to any stack or client environment.
- **Commercial Truth:** **Clients do not pay for "agentic" buzzwords — they pay for predictable, reliable business results.** Never sell a black-box "pray and prompt" agent when a deterministic workflow with bounded AI delivers 99.9% reliability.

---

## 2. The 5 Levels of AI & The Agentic Dial

### The 5-Level Ladder
| Level | Name | Mechanism | Role in Client Systems |
| :--- | :--- | :--- | :--- |
| **L1** | **Automation** | Rule-based logic (`If X -> Do Y`) | Core backbone for reliability (routing, saving, deduplication, schedules). |
| **L2** | **Chatbot** | Plain LLM chat (brain with no hands) | Never sell standalone L2 chat wrappers. |
| **L3** | **AI Assistant** | LLM + Tool Calling (single task) | Clean bounded task execution (draft reply, classify enquiry, summarize audit). |
| **L4** | **AI Agent** | LLM + Tools + Memory + Bounded Loop | **Where we build:** Controlled agentic workflows where the workflow owns routing and the AI handles bounded reasoning. |
| **L5** | **Autonomous Agent** | Human-out-of-loop black box | **Avoid in production:** Unpredictable, opaque, expensive, prompt-injectable. |

### The Agentic Dial (1 → 4)
- **Dial 1–3 (Workflow Stays in Charge — Our Production Zone):**
  1. **Writes a reply** (single bounded generation task).
  2. **Scores / judges** (classifies lead hot/warm/cold or valid/spam).
  3. **Steers a pre-defined branch** (output selects which deterministic path runs next).
- **Dial 4 (Black Box — Never Promise to Clients):** AI independently chooses which apps to call and when.

### The 5 Engineering Truths Against Pure Black-Box Agents
1. **Compounding Error Math:** At 95% accuracy per decision: `5` steps = **77%**, `10` steps = **60%**, `20` steps = **36%** reliability.
2. **Non-Determinism:** Token-by-token generation means same input → different output. Acceptable when phrasing a greeting; **fatal** when deciding whether to send an email, save a lead, or skip a duplicate.
3. **Zero Observability:** When a black box fails, you cannot see why.
4. **Higher Cost & Latency:** Slower and more expensive per execution.
5. **Prompt Injection Risk:** Any AI that reads untrusted inbound messages and autonomously picks app actions can be tricked by malicious input.

**Golden Rule:** *Let AI handle only the step where slight variation is acceptable; let deterministic workflow code handle every step that must happen identically every single time.*

---

## 3. Universal API & App-Communication Anatomy
Every automation is simply **apps talking to one another** via APIs.

### The 4 Parts of Every Request
1. **URL (Address):** Base host + **Endpoint** (`/messages`, `/contacts`, `/files` — one endpoint, one job).
2. **Method (Order):** `GET` (read), `POST` (create/send), `PUT` (replace), `PATCH` (partial edit), `DELETE` (remove).
3. **Headers (Pass):** Metadata checked before the payload is opened (`Authorization: Bearer ...`, `Content-Type: application/json`).
4. **Body (Payload in JSON):** Machine-readable `{ "key": "value" }` objects or `[ ... ]` arrays.

### Authentication Types
- **API Key:** Standing secret pass (e.g., AI providers, internal `CRON_SECRET`). Store strictly in env vars; never expose client-side.
- **OAuth:** Scoped, revocable user permit (`Allow` screen — e.g., Gmail, Google Calendar, Xero, QuickBooks Online).

### HTTP Status Code Triage
- **`2xx` (`200 OK`, `201 Created`):** Succeeded — proceed to next node.
- **`4xx` (`400`, `401`, `403`, `404`, `429`):** **Bug on OUR side** (bad payload, invalid key/token, wrong permissions, wrong endpoint, rate limit).
- **`5xx` (`500`, `502`, `503`):** **Problem on THEIR side** (external provider outage — retry + alert).

### Inbound Events: Polling vs Webhooks
- **Webhook (Preferred — Most Autonomous):** Give the source app our Webhook URL once; it pushes a `POST` request instantaneously when an event occurs (form submission, booking, payment).
- **Polling (Fallback):** Scheduled requests checking *"Anything new?"* when a legacy app does not support webhooks.

---

## 4. Universal Workflow Architecture (The 4 Node Types + Loops + Failure Paths)
Every workflow — from 4 nodes to 400 — is composed of **only 4 node types**:
1. **Trigger Node:** Starts the workflow (`Webhook` = real-time autonomous; `Schedule` = timed autonomous; `Manual` = user-pressed). *Note: Triggers control autonomy, NOT agency.*
2. **App Node:** Sends/receives data from an external app via API.
3. **AI Node:** Bounded reasoning/drafting step.
4. **Logic Node:** Deterministic `If / Else` branches, spam filters, validation gates, and **Failure Paths** (retry + human alert via Telegram).

### Mandatory Workflow Standards for Mercian Wealth Builds
- **Document "Gets & Gives":** Every node has explicit inputs and outputs so data flows cleanly down the chain.
- **Loop Over Lists:** Build each action node once with dynamic placeholders (`{{name}}`, `{{email}}`) and iterate over `N` records cleanly.
- **6-Part AI Node Prompt Contract:**
  1. `ROLE` (who it is)
  2. `GOAL` (what to achieve)
  3. `DATA` (dynamic `{{placeholders}}`)
  4. `LIMIT` (word/length cap)
  5. `RULE` (hard prohibitions — e.g., never quote prices, zero em dashes, zero dev jargon)
  6. `FORMAT` (strict **Fixed-Shape JSON** so downstream Logic Nodes parse it deterministically — never free-text prose)
- **Mandatory Post-AI Validation Gate:** Immediately follow every AI Node with a deterministic Logic Node (`Answer valid?` → Yes: execute App Node; No: retry once, then alert via Telegram).
- **Model Independence ("Swap the Model, Keep the Workflow"):** Isolate the LLM inside a single modular adapter so upgrading to a faster, cheaper, or smarter model never requires rebuilding webhooks, logic gates, database writes, or prompts.

---

## 5. How Mercian Wealth's Live Outreach Engine Already Applies This Doctrine
- **Trigger Nodes:** Scheduled 5-min cron (`cron-job.org` / GitHub Actions → `POST /api/cron/outreach-drip`) + real-time Webhooks (`/api/forms/submit`, `/api/webhooks/calendly`).
- **Pre-Send Logic Gates (Dial 1–3 Control):**
  1. Spam/Misclassification gate (`Hold / disqualified_misclassified` blocked before outreach).
  2. UK Calendar-Day Cadence gate (Day 1 → Day 3 → Day 5 → Day 7 → Week-2 Cold Calls).
  3. Atomic Postgres `UNIQUE` send-receipt lock + Gmail IMAP Sent-folder & Reply/Bounce guard.
  4. Human spacing (`4m`) + Daily caps (`10` Day-1 / `25` Total) + UK weekday window (`08:00–13:00`).
- **App Nodes:** Gmail SMTP/IMAP, Supabase Postgres, Telegram Bot API (`200 OK` verified alerts + failure notifications).
- **Loop Architecture:** One deterministic pipeline handles 55 leads or 5,000 leads identically with zero manual copy-paste.
