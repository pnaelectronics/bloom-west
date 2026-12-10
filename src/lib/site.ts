export function siteUrl() {
  const raw = process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return raw.replace(/\/$/, "");
}

export function paymentMode(): "demo" | "test" | "blocked" {
  const key = process.env.STRIPE_SECRET_KEY?.trim() || "";
  if (!key) return "demo";
  if (key.startsWith("sk_test_")) return "test";
  return "blocked";
}
