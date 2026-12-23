# HI-OS Process Gate — 30-Day B2B Staging Pilot Brief

A bounded, 30-day technical evaluation of the closed **HI-OS Process Evidence & PostgreSQL v3 Admission Core** on one concrete workflow (ERP/WooCommerce CSV import, n8n/Make automation, AI-agent tool call, or payment batch).

---

## 1. Data Boundary, Retention & Privacy (Content-Blind)

- **What is stored:** Only cryptographic `SHA-256` payload hashes, policy epoch identifiers, `ADVANCE` / `HOLD` gate decisions, timestamps, and hash-chained ledger entries.
- **What stays out of the ledger:** Raw business payloads (CSV rows, customer PII, financial line items, or LLM prompt content) are hashed at the boundary and never stored in the admission ledger.
- **Region, Retention & Access:** Hosting region (EU or agreed staging region), log/ledger retention period, and named operator access are agreed in writing before pilot start, with full teardown or export at day 30.

---

## 2. Deployment Model, Key Ownership & Rollback

- **Environment:** Runs as a private, isolated staging instance (dedicated pilot deployment or customer-isolated staging container) wired into one non-production or shadow-mode workflow.
- **Signing Key Ownership:** Ed25519 issuer signing keys are generated and controlled by the designated approval authority — never shared with the public sandbox.
- **Operations & Support:** Named technical contact, staging health monitoring, and incident escalation channel are established for the 30-day window.
- **Zero-Lock-In Rollback:** Because the gate operates as a clean HTTP/JSON middleware boundary (`spec/openapi-sandbox.yaml`), disabling or bypassing the gate call immediately restores the baseline workflow.

---

## 3. Measurable Acceptance Criteria (PostgreSQL v3 Core)

Pilot completion is verified against four reproducible technical checks on your target payload:

1. **1-Byte Tamper Rejection (`409 HOLD`):** Modifying any byte of an approved payload after credential issuance is deterministically rejected.
2. **Durable Anti-Replay Across Restarts & Concurrency:** `ONCE_PER_PROCESS` enforcement is verified in PostgreSQL v3 across service restarts and concurrent duplicate submissions (transactional SQL replay accounting).
3. **Policy-Epoch Cutover:** Advancing the active policy epoch immediately fails closed (`HOLD`) on credentials bound to superseded epochs.
4. **Ledger Integrity & Latency:** Full cryptographic hash-chain recomputation (`prev_hash` → `entry_hash`) passes across the staging ledger, with measured p50/p95 gate latency recorded under target load.

---

## 4. How to Start

- **Open a Pilot Request:** [Request 30-Day B2B Staging Pilot](https://github.com/nkorres78-bit/hios-gate-reference-adapter/issues/new?template=b2b-pilot-request.yml)
- **Enterprise & Architecture Overview:** https://the-able-way.replit.app/the-able-way/#enterprise-dpip
