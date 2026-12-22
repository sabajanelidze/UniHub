import { withSentryConfig } from "@sentry/nextjs/config";

/** @type {import('next').NextConfig} */
const nextConfig = {};

// Without a DSN the app is built exactly as before, with no Sentry code added.
export default process.env.NEXT_PUBLIC_SENTRY_DSN
  ? withSentryConfig(nextConfig, {
      org: process.env.SENTRY_ORG,
      project: "unihub",
      tunnelRoute: "/monitoring",
      webpack: { treeshake: { removeTracing: true, removeDebugLogging: true } },
      silent: !process.env.CI,
    })
  : nextConfig;
