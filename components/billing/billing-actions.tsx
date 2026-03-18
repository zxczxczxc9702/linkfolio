"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { initializePaddle } from "@/lib/billing/paddle-js";
import { Button } from "@/components/shared/button";
import type { BillingSubscriptionStatus, Plan } from "@/lib/types";

type BillingActionsProps = {
  userId: string;
  email: string;
  plan: Plan;
  subscriptionStatus: BillingSubscriptionStatus | null;
  paddleCustomerId: string | null;
  billingConfigured: boolean;
  publicUrl: string;
  currentPeriodEnd: string | null;
};

function formatSubscriptionStatus(status: BillingSubscriptionStatus | null) {
  if (!status) {
    return "Not subscribed";
  }

  return status.replace(/_/g, " ");
}

function formatRenewalDate(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium"
  }).format(new Date(value));
}

export function BillingActions({
  userId,
  email,
  plan,
  subscriptionStatus,
  paddleCustomerId,
  billingConfigured,
  publicUrl,
  currentPeriodEnd
}: BillingActionsProps) {
  const router = useRouter();
  const [busy, setBusy] = useState<"upgrade" | "portal" | "">("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleUpgrade() {
    const clientToken = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN;
    const priceId = process.env.NEXT_PUBLIC_PADDLE_PRO_PRICE_ID;
    const environment = process.env.NEXT_PUBLIC_PADDLE_ENV === "sandbox" ? "sandbox" : "live";

    if (!clientToken || !priceId) {
      setError("Paddle billing is not configured yet.");
      return;
    }

    setBusy("upgrade");
    setError("");
    setMessage("");

    try {
      const paddle = await initializePaddle({
        clientToken,
        environment,
        customerId: paddleCustomerId,
        eventCallback(event) {
          if (event.name === "checkout.completed") {
            setMessage("Payment completed. Waiting for Paddle webhook sync...");
            setBusy("");
            router.refresh();
            window.setTimeout(() => router.refresh(), 2500);
          }
        }
      });

      paddle.Checkout.open({
        items: [
          {
            priceId,
            quantity: 1
          }
        ],
        customer: {
          email
        },
        customData: {
          userId
        },
        settings: {
          displayMode: "overlay",
          theme: "light",
          locale: "en"
        }
      });

      setBusy("");
    } catch (checkoutError) {
      setError(checkoutError instanceof Error ? checkoutError.message : "Unable to open Paddle checkout.");
      setBusy("");
    }
  }

  async function handleManageBilling() {
    setBusy("portal");
    setError("");
    setMessage("");

    const response = await fetch("/api/billing/portal", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      }
    });

    const result = await response.json();

    if (!response.ok) {
      setError(result.error || "Unable to open the customer portal.");
      setBusy("");
      return;
    }

    window.location.assign(result.url);
  }

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Billing status</p>
        <p className="mt-3 font-display text-2xl text-slate-900">{plan === "pro" ? "Pro" : "Free"}</p>
        <p className="mt-2 capitalize">{formatSubscriptionStatus(subscriptionStatus)}</p>
        {currentPeriodEnd ? (
          <p className="mt-2 text-slate-500">Current period ends {formatRenewalDate(currentPeriodEnd)}</p>
        ) : null}
        <p className="mt-2 text-slate-500">Public URL: {publicUrl}</p>
      </div>

      {!billingConfigured ? (
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
          Paddle is not configured yet. Add the Paddle environment variables and webhook in production to enable upgrades.
        </div>
      ) : null}

      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {message ? <p className="text-sm text-teal-700">{message}</p> : null}

      <div className="flex flex-wrap gap-3">
        {plan === "free" ? (
          <Button onClick={handleUpgrade} disabled={busy !== "" || !billingConfigured}>
            {busy === "upgrade" ? "Opening checkout..." : "Upgrade to Pro"}
          </Button>
        ) : null}

        {paddleCustomerId ? (
          <Button variant="secondary" onClick={handleManageBilling} disabled={busy !== "" || !billingConfigured}>
            {busy === "portal" ? "Opening portal..." : "Manage billing"}
          </Button>
        ) : null}
      </div>

      <p className="text-sm text-slate-500">
        Linkfolio uses Paddle as merchant of record, so recurring billing, invoices, and tax handling stay in Paddle.
      </p>
    </div>
  );
}
