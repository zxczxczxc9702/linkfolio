export type Plan = "free" | "pro";
export type TemplateKey = "minimal" | "developer" | "designer";
export type BillingSubscriptionStatus =
  | "active"
  | "trialing"
  | "past_due"
  | "paused"
  | "canceled"
  | "inactive";

export type SocialLinks = {
  website?: string;
  github?: string;
  linkedin?: string;
  twitter?: string;
  dribbble?: string;
  behance?: string;
};

export type UserRecord = {
  id: string;
  email: string;
  username: string;
  plan: Plan;
  custom_domain: string | null;
  analytics_google_tag_id: string | null;
  analytics_plausible_domain: string | null;
  paddle_customer_id: string | null;
  paddle_subscription_id: string | null;
  paddle_price_id: string | null;
  subscription_status: BillingSubscriptionStatus | null;
  current_period_end: string | null;
  paddle_event_id: string | null;
  paddle_event_occurred_at: string | null;
  created_at: string;
};

export type ProfileRecord = {
  user_id: string;
  name: string | null;
  job_title: string | null;
  bio: string | null;
  avatar: string | null;
  social_links: SocialLinks;
  template: TemplateKey;
  updated_at: string;
};

export type ProjectRecord = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  image: string | null;
  link: string | null;
  order_index: number;
  created_at: string;
  updated_at: string;
};

export type PortfolioBundle = {
  user: UserRecord;
  profile: ProfileRecord;
  projects: ProjectRecord[];
};

export type ProfileUpdatePayload = {
  username: string;
  name: string;
  jobTitle: string;
  bio: string;
  avatar: string;
  template: TemplateKey;
  socialLinks: SocialLinks;
};

export type ProjectPayload = {
  id?: string;
  title: string;
  description: string;
  image: string;
  link: string;
};

export type SiteSettingsPayload = {
  customDomain: string;
  googleTagId: string;
  plausibleDomain: string;
};
