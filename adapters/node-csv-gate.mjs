#!/usr/bin/env node
/**
 * HI-OS Process Gate — Zero-Dependency Reference Adapter (Node.js 20+)
 *
 * Demonstrates:
 *  1. Issuing an Ed25519 credential bound to exact CSV bytes (SHA-256)
 *  2. 1-byte tamper rejection with the SAME valid credential (409 HOLD)
 *  3. Exact approved payload admission (200 ADVANCE)
 *  4. Replay rejection on 2nd submission (409 HOLD, ONCE_PER_PROCESS)
 *  5. Linkage verification for the returned sandbox ledger entries
 */

import assert from "node:assert/strict";

const BASE_URL = (
  process.env.HIOS_SANDBOX_URL ||
  "https://the-able-way.replit.app/api/sandbox/gate"
).replace(/\/+$/, "");

const SAMPLE_CSV = [
  "sku,product_name,price_eur",
  "SKU-101,Industrial Valve A,145.00",
  "SKU-102,Pressure Gauge B,89.50",
  "SKU-103,Flow Sensor C,210.00",
].join("\n");

async function postJson(path, body) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  return { status: res.status, data };
}

async function run() {
  console.log(`Target Sandbox: ${BASE_URL}`);

  // 0. Info check
  const infoRes = await fetch(`${BASE_URL}/info`);
  assert.equal(infoRes.status, 200, "GET /info must return 200");
  const info = await infoRes.json();
  console.log(`0. INFO OK      | process=${info.process_id} | mode=${info.runtime_mode}`);

  // 1. Issue Ed25519 credential bound to exact CSV bytes
  const issued = await postJson("/issue", { payload: SAMPLE_CSV });
  assert.equal(issued.status, 200, "POST /issue must return 200");
  assert.ok(issued.data.credential, "credential must be present");
  console.log(`1. ISSUE OK     | payload_sha256=${issued.data.payload_sha256.slice(0, 16)}...`);

  // 2. Tamper exactly 1 byte (145.00 -> 145.01) using the SAME valid credential
  const tamperedCsv = SAMPLE_CSV.replace("145.00", "145.01");
  const tamper = await postJson("/advance", {
    credential: issued.data.credential,
    payload: tamperedCsv,
    request_id: `adapter-tamper-${Date.now()}`,
  });
  assert.equal(tamper.status, 409, "1-byte tamper must return HTTP 409");
  assert.equal(tamper.data.decision, "HOLD");
  assert.equal(tamper.data.reason, "payload_hash_mismatch_tamper_detected");
  console.log(`2. TAMPER BLOCK | HTTP ${tamper.status} ${tamper.data.decision} (${tamper.data.reason})`);

  // 3. Submit exact approved payload -> ADVANCE
  const valid = await postJson("/advance", {
    credential: issued.data.credential,
    payload: SAMPLE_CSV,
    request_id: `adapter-valid-${Date.now()}`,
  });
  assert.equal(valid.status, 200, "Valid payload must return HTTP 200");
  assert.equal(valid.data.decision, "ADVANCE");
  console.log(`3. ADVANCE OK   | HTTP ${valid.status} ${valid.data.decision} (${valid.data.reason})`);

  // 4. Replay the exact same credential -> HOLD
  const replay = await postJson("/advance", {
    credential: issued.data.credential,
    payload: SAMPLE_CSV,
    request_id: `adapter-replay-${Date.now()}`,
  });
  assert.equal(replay.status, 409, "Replay must return HTTP 409");
  assert.equal(replay.data.decision, "HOLD");
  assert.equal(replay.data.reason, "replay_blocked_once_per_process");
  console.log(`4. REPLAY BLOCK | HTTP ${replay.status} ${replay.data.decision} (${replay.data.reason})`);

  // 5. Verify links between returned ledger entries
  const ledgerRes = await fetch(`${BASE_URL}/ledger`);
  assert.equal(ledgerRes.status, 200);
  const ledger = await ledgerRes.json();
  const chronological = [...ledger.entries].reverse();
  assert.ok(chronological.length >= 3, "Expected at least 3 ledger entries");
  for (let i = 1; i < chronological.length; i++) {
    assert.equal(
      chronological[i].prev_hash,
      chronological[i - 1].entry_hash,
      `Broken hash chain at seq ${chronological[i].seq}`,
    );
  }
  console.log(`5. LEDGER OK    | ${chronological.length} checked entries | ledger_links_valid=true`);
  console.log("\nALL 5 REFERENCE ADAPTER CHECKS PASSED.");
}

run().catch((err) => {
  console.error("REFERENCE ADAPTER FAILED:", err);
  process.exit(1);
});
