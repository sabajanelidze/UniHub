import Script from "next/script";

const token = process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN;

/** Cloudflare Web Analytics: page views only, no cookies. Off without a token. */
export function WebAnalytics() {
  if (!token) return null;
  return (
    <Script
      src="https://static.cloudflareinsights.com/beacon.min.js"
      data-cf-beacon={JSON.stringify({ token })}
      strategy="afterInteractive"
    />
  );
}
