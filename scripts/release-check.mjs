import nextEnv from "@next/env";

const { loadEnvConfig } = nextEnv;

loadEnvConfig(process.cwd());

const errors = [];
const warnings = [];

const requiredKeys = [
  "NEXT_PUBLIC_SITE_URL",
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "NEXT_PUBLIC_PADDLE_ENV",
  "NEXT_PUBLIC_PADDLE_CLIENT_TOKEN",
  "NEXT_PUBLIC_PADDLE_PRO_PRICE_ID",
  "NEXT_PUBLIC_LEGAL_BUSINESS_NAME",
  "NEXT_PUBLIC_SUPPORT_EMAIL",
  "PADDLE_API_KEY",
  "PADDLE_WEBHOOK_SECRET"
];

const placeholderPatterns = [
  "your-project.supabase.co",
  "your-anon-key",
  "your-service-role-key",
  "test_or_live_client_side_token",
  "pri_your_monthly_pro_price",
  "support@your-domain.com",
  "pdl_sdbx_or_live_apikey",
  "your_notification_endpoint_secret"
];

function getValue(key) {
  return process.env[key]?.trim() ?? "";
}

function addError(message) {
  errors.push(message);
}

function addWarning(message) {
  warnings.push(message);
}

for (const key of requiredKeys) {
  if (!getValue(key)) {
    addError(`${key} is missing.`);
  }
}

for (const key of requiredKeys) {
  const value = getValue(key);

  if (value && placeholderPatterns.some((pattern) => value.includes(pattern))) {
    addError(`${key} still uses a placeholder value.`);
  }
}

const siteUrl = getValue("NEXT_PUBLIC_SITE_URL");

if (siteUrl) {
  try {
    const parsedUrl = new URL(siteUrl);

    if (parsedUrl.protocol !== "https:") {
      addError("NEXT_PUBLIC_SITE_URL must use https for production.");
    }

    if (["localhost", "127.0.0.1"].includes(parsedUrl.hostname)) {
      addError("NEXT_PUBLIC_SITE_URL cannot point to localhost for production.");
    }
  } catch {
    addError("NEXT_PUBLIC_SITE_URL is not a valid URL.");
  }
}

const paddleEnvironment = getValue("NEXT_PUBLIC_PADDLE_ENV");

if (paddleEnvironment !== "live") {
  addError("NEXT_PUBLIC_PADDLE_ENV must be set to live before launch.");
}

const paddleApiKey = getValue("PADDLE_API_KEY");

if (paddleApiKey.startsWith("pdl_sdbx_")) {
  addError("PADDLE_API_KEY is still using a sandbox key.");
}

if (paddleApiKey && !paddleApiKey.startsWith("pdl_")) {
  addWarning("PADDLE_API_KEY format looks unusual. Double-check the live API key.");
}

const supportEmail = getValue("NEXT_PUBLIC_SUPPORT_EMAIL");

if (supportEmail.endsWith("@your-domain.com")) {
  addError("NEXT_PUBLIC_SUPPORT_EMAIL still uses the example domain.");
}

const businessName = getValue("NEXT_PUBLIC_LEGAL_BUSINESS_NAME");

if (businessName.toLowerCase() === "linkfolio") {
  addWarning("NEXT_PUBLIC_LEGAL_BUSINESS_NAME is still the default brand name. Confirm that it matches the legal business name used in Paddle.");
}

const legalEffectiveDate = getValue("NEXT_PUBLIC_LEGAL_EFFECTIVE_DATE");

if (!legalEffectiveDate) {
  addWarning("NEXT_PUBLIC_LEGAL_EFFECTIVE_DATE is not set. Legal pages will still render, but the effective date will be blank.");
}

if (warnings.length > 0) {
  console.log("Release check warnings:");
  for (const warning of warnings) {
    console.log(`- ${warning}`);
  }
  console.log("");
}

if (errors.length > 0) {
  console.error("Release check failed:");
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

console.log("Release check passed.");
console.log("- Environment values needed for launch are present.");
console.log("- Site URL looks production-ready.");
console.log("- Paddle is configured for live billing.");
