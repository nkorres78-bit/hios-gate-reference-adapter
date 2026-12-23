# HI-OS Process Gate — Reference Adapter & Public Sandbox Spec

[![Live Sandbox Smoke Test](https://github.com/nkorres78-bit/hios-gate-reference-adapter/actions/workflows/main.yml/badge.svg)](https://github.com/nkorres78-bit/hios-gate-reference-adapter/actions/workflows/main.yml)

[![HI-OS Process Gate — Live 3-Click Sandbox Demo](docs/hios-gate-preview.png)](https://the-able-way.replit.app/api/sandbox/gate/demo)

A lightweight, open-source reference adapter and OpenAPI contract for integrating **fail-closed cryptographic approval gates** into CSV imports, n8n workflows, and AI-agent tool calls.

> **Architecture & IP Boundary:**
> This repository contains **only** the open client adapter, OpenAPI specification, and n8n template (MIT-licensed).
> The underlying **HI-OS Process Evidence & PostgreSQL v3 Admission Core** (transactional policy-epoch locking, durable SQL replay accounting, least-privilege DB fencing, and owner-triggered reconciliation) is **closed-source / proprietary**.
> The public test sandbox runs an **ephemeral in-memory Ed25519 evaluation instance** (`No Production SLA`, rate-limited to 120 requests/hour per IP) so any developer can verify the wire contract in 2 minutes.
> Self-service evaluation sandbox: any developer can issue test credentials to verify the wire contract in 2 minutes; production deployments use dedicated issuer authorities and durable PostgreSQL v3 storage.

---

## What It Demonstrates in 20 Seconds

1. **Ed25519 Payload Binding:** An approved artifact (CSV, JSON command, or AI-agent tool call) is bound via `SHA-256` to a signed Ed25519 credential.
2. **1-Byte Tamper Rejection (`409 HOLD`):** Modifying even a single byte of the payload (`145.00` → `145.01`) with the same valid credential is immediately rejected (`payload_hash_mismatch_tamper_detected`).
3. **Fail-Closed Admission (`200 ADVANCE`):** Only the exact approved payload with a valid, unexpired credential for the active policy epoch is admitted.
4. **Anti-Replay (`409 HOLD`):** Re-submitting the same credential a second time is blocked under `ONCE_PER_PROCESS` (`replay_blocked_once_per_process`).
5. **Append-Only Hash-Chained Ledger:** Both `ADVANCE` and `HOLD` decisions are recorded in an inspectable hash-chained ledger (`prev_hash` → `entry_hash`).

---

## Quickstart (Zero Dependencies — Node.js 20+)

### Option A: Browser 3-Click Demo (No Terminal Needed)
Open the live interactive sandbox demo in your browser:
**[Open Live 3-Click Sandbox Demo →](https://the-able-way.replit.app/api/sandbox/gate/demo)** (https://the-able-way.replit.app/api/sandbox/gate/demo)

### Option B: Run the Reference Adapter via CLI
```bash
node adapters/node-csv-gate.mjs
```

To point at a local or custom staging endpoint:
```bash
HIOS_SANDBOX_URL="http://127.0.0.1:8080/api/sandbox/gate" node adapters/node-csv-gate.mjs
```

### Option C: Import the n8n Approval Gate Workflow
1. Open n8n → **Workflows** → **Import from File**.
2. Select `adapters/n8n-approval-gate.json`.
3. Click **Test Workflow** to see `Issue Credential` → `Gate Advance` → `IF HTTP 200 and decision == ADVANCE` branching live. Other HTTP responses go to the blocked branch; connection errors stop the workflow.

---

## Repository Contents

| Path | Description |
|---|---|
| `spec/openapi-sandbox.yaml` | OpenAPI 3.1 contract for `/info`, `/issue`, `/advance`, and `/ledger`. |
| `adapters/node-csv-gate.mjs` | Zero-dependency Node.js 20+ client checking issuance, tampering, admission, replay, and links between returned ledger entries. |
| `adapters/n8n-approval-gate.json` | Ready-to-import n8n workflow template for fail-closed automation gating. |
| `LICENSE` | MIT License (applies strictly to this reference adapter repository). |

The client smoke check verifies `prev_hash` → `entry_hash` continuity across the returned ledger entries; full cryptographic recomputation and durable PostgreSQL v3 persistence are provided by the commercial Admission Core.

---

## Next Steps (Three Clear Paths)

1. **Free Evaluation & Feedback:** Run the sandbox and open a GitHub Issue with your use case (AI agent approvals, ERP/WooCommerce CSV imports, n8n workflows) or integration questions.
2. **30-Day Staging Pilot:** Want to test a dedicated policy and custom payload workflow in a staging environment? Open an issue or contact via the website ([the-able-way.replit.app/the-able-way](https://the-able-way.replit.app/the-able-way/)).
3. **Production Licensing / Partner Deployment:** The closed PostgreSQL v3 Admission Core (122/122 live PostgreSQL 16.10 receiver tests, audit-ready package scoped with independent security auditors) is available for commercial licensing and partner-operated deployments.
