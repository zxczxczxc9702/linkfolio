import type { Metadata } from "next";

import { LegalPage, buildLegalMetadata } from "@/components/shared/legal-page";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = buildLegalMetadata(
  "Terms of Service",
  "Terms of Service for Linkfolio, including account, billing, and acceptable use terms.",
  "/terms"
);

const sections = [
  {
    title: "Scope",
    body: (
      <>
        <p>
          These Terms of Service govern your use of {siteConfig.name}, including the public portfolio pages, dashboard,
          subscription features, and resume generation tools operated by {siteConfig.legalBusinessName}.
        </p>
        <p>
          By creating an account or using the service, you agree to these terms. If you do not agree, do not use the
          service.
        </p>
      </>
    )
  },
  {
    title: "Accounts and acceptable use",
    body: (
      <>
        <p>You must provide accurate account information and keep your login credentials secure.</p>
        <p>
          You may not use Linkfolio to publish unlawful, deceptive, infringing, abusive, or malicious content, or to
          interfere with the service, other users, or third-party systems.
        </p>
      </>
    )
  },
  {
    title: "Content and public pages",
    body: (
      <>
        <p>
          You retain ownership of the profile details, project information, images, and links that you submit. You
          grant {siteConfig.legalBusinessName} a limited license to host, process, and display that content so the
          service can operate.
        </p>
        <p>
          You are responsible for ensuring that your uploaded content is accurate and that you have permission to use
          any text, images, trademarks, or links that appear on your public page.
        </p>
      </>
    )
  },
  {
    title: "Subscriptions and billing",
    body: (
      <>
        <p>
          Linkfolio offers a free plan and a paid Pro plan. Paid subscriptions renew automatically unless canceled
          before the next billing date.
        </p>
        <p>
          Payments are processed by Paddle, which acts as merchant of record for subscription transactions. Paddle may
          handle billing, tax collection, invoices, and payment-related support obligations.
        </p>
      </>
    )
  },
  {
    title: "Availability and changes",
    body: (
      <>
        <p>
          The service may change over time. Features may be added, removed, suspended, or updated without prior notice
          when necessary for maintenance, security, compliance, or product improvement.
        </p>
        <p>
          We aim to keep the service available, but uninterrupted access is not guaranteed.
        </p>
      </>
    )
  },
  {
    title: "Termination",
    body: (
      <>
        <p>
          You may stop using Linkfolio at any time. We may suspend or terminate access if you violate these terms,
          misuse the service, or create material legal, financial, or security risk.
        </p>
        <p>Termination does not remove obligations that are intended to survive, including payment and liability terms.</p>
      </>
    )
  },
  {
    title: "Disclaimers and liability",
    body: (
      <>
        <p>
          Linkfolio is provided on an &quot;as is&quot; and &quot;as available&quot; basis to the maximum extent
          permitted by law. We do not guarantee uninterrupted operation, error-free output, or specific commercial
          outcomes from using the service.
        </p>
        <p>
          To the maximum extent permitted by law, {siteConfig.legalBusinessName} is not liable for indirect, incidental,
          special, consequential, or punitive damages arising from use of the service.
        </p>
      </>
    )
  },
  {
    title: "Contact",
    body: (
      <p>
        Questions about these terms can be sent to{" "}
        <a href={`mailto:${siteConfig.supportEmail}`} className="font-semibold text-slate-900 underline underline-offset-4">
          {siteConfig.supportEmail}
        </a>
        .
      </p>
    )
  }
];

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Terms"
      title="Terms of Service"
      description="The operating terms for using Linkfolio, publishing public portfolio pages, and subscribing to the Pro plan."
      sections={sections}
    />
  );
}
