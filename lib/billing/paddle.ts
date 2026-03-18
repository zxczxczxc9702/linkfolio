import { createHmac, timingSafeEqual } from "node:crypto";

import type { BillingSubscriptionStatus, Plan } from "@/lib/types";

export type PaddleEnvironment = "sandbox" | "live";

export type PaddleSubscriptionPayload = {
  id: string;
  customer_id: string | null;
  status: string;
  custom_data?: Record<string, unknown> | null;
  items?: Array<{
    price?: {
      id?: string | null;
    } | null;
  }> | null;
  current_billing_period?: {
    ends_at?: string | null;
  } | null;
};

export type PaddleWebhookEvent<T = unknown> = {
  event_id: string;
  event_type: string;
  occurred_at: string;
  data: T;
};

type PaddlePortalSessionResponse = {
  data: {
    urls?: {
      general?: {
        overview?: string;
      };
    };
  };
};

const proStatuses = new Set(["active", "trialing", "past_due"]);

export function getPaddleEnvironment(): PaddleEnvironment {
  return process.env.NEXT_PUBLIC_PADDLE_ENV === "sandbox" || process.env.PADDLE_ENV === "sandbox"
    ? "sandbox"
    : "live";
}

export function isPaddleClientConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN &&
      process.env.NEXT_PUBLIC_PADDLE_PRO_PRICE_ID
  );
}

export function isPaddleServerConfigured() {
  return Boolean(
    isPaddleClientConfigured() &&
      process.env.PADDLE_API_KEY &&
      process.env.PADDLE_WEBHOOK_SECRET
  );
}

export function resolvePlanFromSubscriptionStatus(status: string | null | undefined): Plan {
  return status && proStatuses.has(status) ? "pro" : "free";
}

export function normalizeSubscriptionStatus(
  status: string | null | undefined
): BillingSubscriptionStatus | null {
  switch (status) {
    case "active":
    case "trialing":
    case "past_due":
    case "paused":
    case "canceled":
      return status;
    case "inactive":
      return "inactive";
    default:
      return status ? "inactive" : null;
  }
}

export function getPaddleApiBaseUrl() {
  return getPaddleEnvironment() === "sandbox"
    ? "https://sandbox-api.paddle.com"
    : "https://api.paddle.com";
}

export function getPaddleClientConfig() {
  return {
    clientToken: process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN ?? "",
    environment: getPaddleEnvironment(),
    priceId: process.env.NEXT_PUBLIC_PADDLE_PRO_PRICE_ID ?? ""
  };
}

export async function paddleApiRequest<T>(
  pathname: string,
  init: RequestInit = {}
): Promise<T> {
  const apiKey = process.env.PADDLE_API_KEY;

  if (!apiKey) {
    throw new Error("PADDLE_API_KEY is not configured.");
  }

  const response = await fetch(`${getPaddleApiBaseUrl()}${pathname}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {})
    },
    cache: "no-store"
  });

  const result = (await response.json().catch(() => null)) as
    | { error?: { detail?: string; errors?: Array<{ detail?: string }> } }
    | null;

  if (!response.ok) {
    const detail =
      result?.error?.errors?.[0]?.detail ||
      result?.error?.detail ||
      `Paddle API request failed with status ${response.status}.`;
    throw new Error(detail);
  }

  return result as T;
}

export async function createPaddlePortalLink(input: {
  customerId: string;
  subscriptionId?: string | null;
}) {
  const body = input.subscriptionId
    ? {
        subscription_ids: [input.subscriptionId]
      }
    : {};

  const response = await paddleApiRequest<PaddlePortalSessionResponse>(
    `/customers/${input.customerId}/portal-sessions`,
    {
      method: "POST",
      body: JSON.stringify(body)
    }
  );

  const url = response.data.urls?.general?.overview;

  if (!url) {
    throw new Error("Paddle did not return a customer portal URL.");
  }

  return url;
}

export function extractUserIdFromPaddleCustomData(
  customData: Record<string, unknown> | null | undefined
) {
  const userId = customData?.userId;
  return typeof userId === "string" && userId ? userId : null;
}

function safeCompareHex(expectedHex: string, candidateHex: string) {
  try {
    const expected = Buffer.from(expectedHex, "hex");
    const candidate = Buffer.from(candidateHex, "hex");

    if (expected.length !== candidate.length) {
      return false;
    }

    return timingSafeEqual(expected, candidate);
  } catch {
    return false;
  }
}

export function verifyPaddleWebhookSignature(rawBody: string, signatureHeader: string) {
  const secret = process.env.PADDLE_WEBHOOK_SECRET;

  if (!secret) {
    throw new Error("PADDLE_WEBHOOK_SECRET is not configured.");
  }

  const entries = signatureHeader.split(";").map((part) => part.trim());
  const timestamp = entries.find((part) => part.startsWith("ts="))?.slice(3);
  const signatures = entries
    .filter((part) => part.startsWith("h1="))
    .map((part) => part.slice(3));

  if (!timestamp || signatures.length === 0) {
    return false;
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  const timestampSeconds = Number(timestamp);

  if (!Number.isFinite(timestampSeconds) || Math.abs(nowSeconds - timestampSeconds) > 300) {
    return false;
  }

  const signedPayload = `${timestamp}:${rawBody}`;
  const expectedSignature = createHmac("sha256", secret).update(signedPayload).digest("hex");

  return signatures.some((signature) => safeCompareHex(expectedSignature, signature));
}

export function shouldIgnoreBillingEvent(
  lastProcessedAt: string | null | undefined,
  nextOccurredAt: string | null | undefined
) {
  if (!lastProcessedAt || !nextOccurredAt) {
    return false;
  }

  return new Date(nextOccurredAt).getTime() < new Date(lastProcessedAt).getTime();
}
