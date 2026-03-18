import type { Metadata } from "next";

import { LegalPage, buildLegalMetadata } from "@/components/shared/legal-page";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = buildLegalMetadata(
  "Privacy Policy",
  "Privacy Policy for Linkfolio, including what data is collected and how it is used.",
  "/privacy"
);

const sections = [
  {
    title: "Information we collect",
    body: (
      <>
        <p>
          We collect information you provide directly, including account details, profile content, project entries,
          uploaded images, social links, and support messages.
        </p>
        <p>
          We also collect operational data needed to run the service, such as authentication events, basic device or
          browser metadata, and billing-related identifiers returned by Paddle.
        </p>
      </>
    )
  },
  {
    title: "How we use information",
    body: (
      <>
        <p>
          We use personal information to create and maintain your account, generate public portfolio pages, process
          subscriptions, respond to support requests, prevent abuse, and improve the service.
        </p>
        <p>We do not sell your personal information.</p>
      </>
    )
  },
  {
    title: "Public content",
    body: (
      <>
        <p>
          Your public portfolio page is designed to be publicly accessible. Any profile text, project details, links,
          and images that you choose to publish may be indexed by search engines and viewed by anyone with the page
          URL.
        </p>
        <p>You should only publish information that you are comfortable making public.</p>
      </>
    )
  },
  {
    title: "Service providers",
    body: (
      <>
        <p>
          We use third-party infrastructure providers to operate Linkfolio, including Supabase for authentication,
          database, and file storage, Vercel for hosting, and Paddle for subscription billing and payment processing.
        </p>
        <p>
          These providers process information only as needed to deliver their parts of the service and under their own
          applicable privacy and security obligations.
        </p>
      </>
    )
  },
  {
    title: "Retention and security",
    body: (
      <>
        <p>
          We retain information for as long as needed to provide the service, comply with legal obligations, resolve
          disputes, and enforce agreements.
        </p>
        <p>
          We use reasonable technical and organizational safeguards, but no internet-based system can be guaranteed
          completely secure.
        </p>
      </>
    )
  },
  {
    title: "Your choices",
    body: (
      <>
        <p>
          You can update or delete portions of your profile from your dashboard. You can also cancel your subscription
          through the billing portal made available in your account settings.
        </p>
        <p>
          If you need help accessing, correcting, or deleting account data, contact{" "}
          <a href={`mailto:${siteConfig.supportEmail}`} className="font-semibold text-slate-900 underline underline-offset-4">
            {siteConfig.supportEmail}
          </a>
          .
        </p>
      </>
    )
  },
  {
    title: "Policy updates",
    body: (
      <>
        <p>
          We may update this Privacy Policy from time to time to reflect legal, technical, or product changes. The
          effective date above will be updated when material revisions are published.
        </p>
      </>
    )
  }
];

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Privacy"
      title="Privacy Policy"
      description="What Linkfolio collects, why it is collected, how public pages work, and which providers help deliver the service."
      sections={sections}
    />
  );
}
