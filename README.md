# Flat Menu

A phone-first web app for a shared flat's weekly lunch and dinner menu: swaps, out-of-stock alerts, shopping list with an AI fridge scan, night-before soak reminders, and a Hindi cook view.

- `public/` static app (plain HTML, CSS, JS). `public/app/` is the main app; `public/menu/` the older shared menu and recipe catalogue; `public/poll/` the dish poll.
- `api/` Vercel functions: `scan` (Gemini fridge scan), `notify` (web push on activity), `soak` (21:30 reminder), `pushtest`.
- `supabase/migrations/` database schema, row-level security, triggers and scheduled jobs.

Secrets live in Vercel environment variables and Supabase, never in this repo: `SUPABASE_SECRET_KEY`, `GEMINI_API_KEY`, `VAPID_PRIVATE_KEY`, `HOOK_SECRET`, `CRON_SECRET`.
