-- Table for exam reminders (see decisions/0002). Only adds; safe to run twice.
CREATE TABLE IF NOT EXISTS "push_subscriptions" (
  "endpoint" text PRIMARY KEY NOT NULL,
  "p256dh" text NOT NULL,
  "auth" text NOT NULL,
  "group_code" text NOT NULL,
  "last_sent_on" date,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);
