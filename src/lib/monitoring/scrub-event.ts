import type { ErrorEvent } from "@sentry/nextjs";

const REDACTIONS: [RegExp, string][] = [
  [/https?:\/\/\S+/gi, "[url]"],
  [/[^\s@"'<>]+@[^\s@"'<>]+/g, "[email]"],
  [/(["'`])(?:(?!\1).)*\1/g, "[text]"],
  [/[„“”«][^“”»]*[“”»]/g, "[text]"],
  [/[\w-]{20,}(?:\.[\w-]+)*/g, "[key]"],
  [/[\u10A0-\u10FF]+(?:[\s-]+[\u10A0-\u10FF]+)*/g, "[text]"],
  [/\d+(?:[.,:-]\d+)*/g, "[number]"],
];

/** Removes everything from an error message that could be about a person. */
export function redact(text: string): string {
  return REDACTIONS.reduce(
    (result, [pattern, replacement]) => result.replace(pattern, replacement),
    text
  );
}

const withoutQuery = (address: string) => address.split(/[?#]/)[0];

/**
 * Builds the error report from a short list of safe fields. Anything not
 * listed here (user, cookies, request bodies, breadcrumbs, variables) is
 * dropped, because UniHub pages show grades and payments.
 */
export function scrubEvent(event: ErrorEvent): ErrorEvent {
  return {
    type: undefined,
    event_id: event.event_id,
    timestamp: event.timestamp,
    platform: event.platform,
    level: event.level,
    environment: event.environment,
    release: event.release,
    // "never" tells Sentry not to work out the student's IP address.
    sdk: { name: event.sdk?.name, version: event.sdk?.version, settings: { infer_ip: "never" } },
    debug_meta: event.debug_meta,
    transaction: event.transaction && withoutQuery(event.transaction),
    message: event.message && redact(event.message),
    exception: event.exception && {
      values: event.exception.values?.map((exception) => ({
        type: exception.type,
        value: exception.value && redact(exception.value),
        stacktrace: exception.stacktrace && {
          frames: exception.stacktrace.frames?.map((frame) => ({
            filename: frame.filename && withoutQuery(frame.filename),
            function: frame.function,
            lineno: frame.lineno,
            colno: frame.colno,
            in_app: frame.in_app,
          })),
        },
      })),
    },
  };
}
