// Next.js runs this file in every browser before the app starts. The DSN is
// filled in at build time, so without one Sentry's code is left out here.
if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
  require("./lib/monitoring/sentry-browser");
}
