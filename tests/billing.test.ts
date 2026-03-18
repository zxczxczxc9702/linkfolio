import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";

import {
  normalizeSubscriptionStatus,
  resolvePlanFromSubscriptionStatus,
  shouldIgnoreBillingEvent,
  verifyPaddleWebhookSignature
} from "../lib/billing/paddle.js";

test("resolvePlanFromSubscriptionStatus maps active-like states to pro", () => {
  assert.equal(resolvePlanFromSubscriptionStatus("active"), "pro");
  assert.equal(resolvePlanFromSubscriptionStatus("trialing"), "pro");
  assert.equal(resolvePlanFromSubscriptionStatus("past_due"), "pro");
  assert.equal(resolvePlanFromSubscriptionStatus("paused"), "free");
  assert.equal(resolvePlanFromSubscriptionStatus(null), "free");
});

test("normalizeSubscriptionStatus keeps supported values and falls back to inactive", () => {
  assert.equal(normalizeSubscriptionStatus("active"), "active");
  assert.equal(normalizeSubscriptionStatus("paused"), "paused");
  assert.equal(normalizeSubscriptionStatus("unknown-status"), "inactive");
  assert.equal(normalizeSubscriptionStatus(null), null);
});

test("shouldIgnoreBillingEvent only ignores older webhook timestamps", () => {
  assert.equal(
    shouldIgnoreBillingEvent("2026-03-17T12:00:00.000Z", "2026-03-17T11:59:59.000Z"),
    true
  );
  assert.equal(
    shouldIgnoreBillingEvent("2026-03-17T12:00:00.000Z", "2026-03-17T12:00:01.000Z"),
    false
  );
  assert.equal(shouldIgnoreBillingEvent(null, "2026-03-17T12:00:01.000Z"), false);
});

test("verifyPaddleWebhookSignature accepts valid signatures and rejects invalid ones", () => {
  const previousSecret = process.env.PADDLE_WEBHOOK_SECRET;
  const secret = "pdl_test_secret";
  process.env.PADDLE_WEBHOOK_SECRET = secret;

  try {
    const body = JSON.stringify({ event_type: "subscription.updated" });
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const signature = createHmac("sha256", secret)
      .update(`${timestamp}:${body}`)
      .digest("hex");

    assert.equal(verifyPaddleWebhookSignature(body, `ts=${timestamp};h1=${signature}`), true);
    assert.equal(verifyPaddleWebhookSignature(body, `ts=${timestamp};h1=deadbeef`), false);
  } finally {
    process.env.PADDLE_WEBHOOK_SECRET = previousSecret;
  }
});
