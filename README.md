# English Classes

This project was created to manage and organize private English classes.

It is a functional web application that allows scheduling classes, managing students and guardians, issuing invoices, and tracking payments. Teachers and administrators can use the dashboard to run their classes; families can log in to view their invoices and account status.

Built with Next.js and modern tooling.

### Deploy (Vercel)

The repo is set up to build on Vercel with **pnpm**. In your Vercel project, set these **Environment Variables** (Production and Preview):

- `NEXT_PUBLIC_SUPABASE_URL` – Supabase project URL  
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` – Supabase anon key  
- `SUPABASE_SERVICE_ROLE_KEY` – Supabase service role key (for admin actions)

Optional: `NEXT_PUBLIC_APP_URL` (your Vercel URL), Google Calendar vars, `CRON_SECRET` for the cron endpoint.  
`DATABASE_URL` / `DIRECT_URL` are not required for the build; the app uses Supabase.
