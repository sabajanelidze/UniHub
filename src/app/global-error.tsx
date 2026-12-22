"use client";

import { useEffect } from "react";
import NextError from "next/error";

export default function GlobalError({ error }: { error: Error }) {
  useEffect(() => {
    // Loaded only when Sentry is on: a normal import here would add its code
    // to every page.
    if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
      import("@sentry/nextjs").then((Sentry) => Sentry.captureException(error));
    }
  }, [error]);

  return (
    <html lang="ka">
      <body>
        <NextError statusCode={0} />
      </body>
    </html>
  );
}
