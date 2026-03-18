import { NextResponse } from "next/server";

import {
  extractUserIdFromPaddleCustomData,
  isPaddleServerConfigured,
  normalizeSubscriptionStatus,
  resolvePlanFromSubscriptionStatus,
  shouldIgnoreBillingEvent,
  type PaddleSubscriptionPayload,
  type PaddleWebhookEvent,
  verifyPaddleWebhookSignature
} from "@/lib/billing/paddle";
import { createAdminClient } from "@/lib/supabase/admin";
import type { UserRecord } from "@/lib/types";

export const runtime = "nodejs";

const supportedSubscriptionEvents = new Set([
  "subscription.created",
  "subscription.updated",
  "subscription.activated",
  "subscription.canceled",
  "subscription.paused",
  "subscription.resumed",
  "subscription.past_due"
]);

async function findBillingUser(
  supabase: ReturnType<typeof createAdminClient>,
  subscription: PaddleSubscriptionPayload
) {
  const userId = extractUserIdFromPaddleCustomData(subscription.custom_data);

  if (userId) {
    const { data } = await supabase
      .from("users")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    if (data) {
      return data as UserRecord;
    }
  }

  if (subscription.id) {
    const { data } = await supabase
      .from("users")
      .select("*")
      .eq("paddle_subscription_id", subscription.id)
      .maybeSingle();

    if (data) {
      return data as UserRecord;
    }
  }

  if (subscription.customer_id) {
    const { data } = await supabase
      .from("users")
      .select("*")
      .eq("paddle_customer_id", subscription.customer_id)
      .maybeSingle();

    if (data) {
      return data as UserRecord;
    }
  }

  return null;
}

async function syncSubscriptionEvent(event: PaddleWebhookEvent<PaddleSubscriptionPayload>) {
  const supabase = createAdminClient();
  const user = await findBillingUser(supabase, event.data);

  if (!user) {
    return;
  }

  if (shouldIgnoreBillingEvent(user.paddle_event_occurred_at, event.occurred_at)) {
    return;
  }

  const normalizedStatus = normalizeSubscriptionStatus(event.data.status);
  const nextPlan = resolvePlanFromSubscriptionStatus(normalizedStatus);
  const nextPriceId = event.data.items?.[0]?.price?.id ?? user.paddle_price_id;

  const { error } = await supabase
    .from("users")
    .update({
      plan: nextPlan,
      paddle_customer_id: event.data.customer_id ?? user.paddle_customer_id,
      paddle_subscription_id: event.data.id,
      paddle_price_id: nextPriceId,
      subscription_status: normalizedStatus,
      current_period_end: event.data.current_billing_period?.ends_at ?? null,
      paddle_event_id: event.event_id,
      paddle_event_occurred_at: event.occurred_at
    })
    .eq("id", user.id);

  if (error) {
    throw new Error(error.message);
  }
}

export async function POST(request: Request) {
  try {
    if (!isPaddleServerConfigured()) {
      return NextResponse.json(
        { error: "Paddle billing is not configured on the server." },
        { status: 503 }
      );
    }

    const signatureHeader = request.headers.get("Paddle-Signature");

    if (!signatureHeader) {
      return NextResponse.json({ error: "Missing Paddle-Signature header." }, { status: 400 });
    }

    const rawBody = await request.text();

    if (!verifyPaddleWebhookSignature(rawBody, signatureHeader)) {
      return NextResponse.json({ error: "Invalid Paddle signature." }, { status: 400 });
    }

    const event = JSON.parse(rawBody) as PaddleWebhookEvent<PaddleSubscriptionPayload>;

    if (supportedSubscriptionEvents.has(event.event_type)) {
      await syncSubscriptionEvent(event);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unable to process Paddle webhook."
      },
      { status: 400 }
    );
  }
}
