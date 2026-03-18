import type { Metadata } from "next";

import { LegalPage, buildLegalMetadata } from "@/components/shared/legal-page";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = buildLegalMetadata(
  "Refund Policy",
  "Refund Policy for Linkfolio subscriptions and how cancellations are handled.",
  "/refund-policy"
);

const sections = [
  {
    title: "Free plan",
    body: (
      <p>
        The free plan does not require payment and can be used without billing charges, subject to product limits such
        as project count and Linkfolio branding.
      </p>
    )
  },
  {
    title: "Subscription billing",
    body: (
      <>
        <p>
          Pro subscriptions are billed in advance on a recurring monthly basis unless otherwise stated at checkout.
          When you subscribe, Paddle processes the transaction as merchant of record.
        </p>
        <p>
          You can cancel at any time. Cancellation prevents future renewals, and access remains available until the end
          of the current paid billing period unless otherwise required by law.
        </p>
      </>
    )
  },
  {
    title: "Refund eligibility",
    body: (
      <>
        <p>
          Because Linkfolio is a digital software service with immediate access after purchase, subscription charges are
          generally non-refundable once a billing cycle has started.
        </p>
        <p>
          We may still review refund requests submitted within 14 days of the charge in cases such as accidental
          duplicate purchases, clear billing errors, or technical failure that prevented reasonable use of the service.
        </p>
      </>
    )
  },
  {
    title: "How refunds are issued",
    body: (
      <>
        <p>
          If a refund is approved, it will be issued through the original payment method via Paddle. Processing time
          may vary depending on your payment provider.
        </p>
        <p>
          Chargebacks should be avoided when possible. Please contact support first so billing issues can be reviewed
          and resolved directly.
        </p>
      </>
    )
  },
  {
    title: "How to request help",
    body: (
      <p>
        To request a refund review or report a billing issue, email{" "}
        <a href={`mailto:${siteConfig.supportEmail}`} className="font-semibold text-slate-900 underline underline-offset-4">
          {siteConfig.supportEmail}
        </a>{" "}
        with the email address used for purchase and a short explanation of the issue.
      </p>
    )
  }
];

export default function RefundPolicyPage() {
  return (
    <LegalPage
      eyebrow="Refunds"
      title="Refund Policy"
      description="How Linkfolio handles monthly subscription charges, cancellations, and refund requests for digital access."
      sections={sections}
    />
  );
}
