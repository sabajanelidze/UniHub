import type { BrowserOptions } from "@sentry/nextjs";
import { scrubEvent } from "./scrub-event";

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

/** Errors only: no replay, no traces, no breadcrumbs. Off without a DSN. */
export const sentryOptions = {
  dsn,
  enabled: Boolean(dsn),
  environment: process.env.NEXT_PUBLIC_VERCEL_ENV ?? "development",
  maxBreadcrumbs: 0,
  // Sentry collects all of these unless told not to.
  dataCollection: {
    userInfo: false,
    cookies: false,
    httpHeaders: false,
    httpBodies: [],
    urlQueryParams: false,
    databaseQueryData: false,
    stackFrameVariables: false,
    frameContextLines: 0,
  },
  beforeSend: scrubEvent,
} satisfies BrowserOptions;
