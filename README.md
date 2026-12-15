# Zcash Builders

Zcash Builders is a learning platform for developers who want to build with Zcash. It brings together an eight-week curriculum, hands-on labs, student progress tracking, and tools for managing applications and cohorts.

The course moves from blockchain fundamentals through Zcash protocols and application development, then into contributing to Zcash open source projects. The public site and learning portal are built with Next.js and React; Supabase provides authentication and application, learner, and cohort data.

## Run locally

### Requirements

- Node.js and npm
- Docker and the Supabase CLI for local database setup
- A Supabase project for features that use authentication or stored data

### Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create your local environment file from the example:

   ```bash
   cp .env.local.example .env.local
   ```

3. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local` using the values for your Supabase project. The example file contains placeholders. Do not commit `.env.local` or private credentials.

   Set `SUPABASE_SERVICE_ROLE_KEY` as a server-only environment variable for application submissions. Never expose it with a `NEXT_PUBLIC_` prefix. Before an existing project adopts the application submission migration, review and resolve duplicate normalized application emails; the migration intentionally does not delete existing records.

4. Start the local Supabase stack and apply all migrations to a clean database:

   ```bash
   npx supabase start
   npx supabase db reset
   ```

   `db reset` recreates the local database and applies `supabase/migrations/` in timestamp order. Do not run it against a hosted project; it deletes local database data.

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000).

The public landing page can be viewed without signing in. Applying, signing in, and portal features need working Supabase configuration and the migrations in `supabase/migrations/`.

## Useful commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run lint` | Run ESLint |
| `npm test` | Run isolated application validation tests |
| `npm run build` | Create a production build |
| `npm run start` | Serve a production build locally |

## Project layout

| Path | Contents |
| --- | --- |
| `src/app/` | Next.js routes for the public site, applications, learning portal, dashboard, and admin views |
| `src/components/` | Shared navigation, landing page, learning, and admin components |
| `src/lib/curriculum/outline.ts` | Curriculum structure, lesson metadata, and stable lesson IDs |
| `src/lib/curriculum/content/` | Lesson text grouped by module |
| `src/lib/supabase/` | Supabase browser, server, and middleware clients |
| `src/types/` | Shared application and database-facing TypeScript types |
| `supabase/migrations/` | Ordered schema, policy, function, and seed migrations |
| `supabase/functions/` | Supabase Edge Functions, including automatic lab review |

Migrations run once per database in timestamp order. The enrollment-name migration includes a one-time profile backfill. The application-submission migration refuses to proceed when normalized duplicate emails exist; review and resolve those records before applying it to a database with existing data. Seed migrations insert curriculum video, XP, lab, and evidence metadata for a fresh database.

For a hosted database previously configured by manually running the old root SQL scripts, do not reset it or blindly replay migrations. Compare the live schema/data with each migration, then register only changes already applied using `supabase migration repair --status applied <version>` for each verified migration version. Apply any missing migrations through the normal migration workflow. Back up the hosted database before making changes.

Pull requests run `npm test`, `npm run lint`, and `npm run build`. The lab auto-review evidence/security tests run with Deno using `deno test --allow-net supabase/functions/lab-auto-review/*_test.ts`. These checks use mocked network responses and do not connect to production Supabase. Database-dependent auth, cohort, and enrollment behavior still requires a local Supabase test project and is not exercised by this CI workflow.

Lesson IDs are used to associate learner progress with lessons. Keep existing IDs stable; add new IDs rather than renumbering lessons.

## Contributing

1. Check the repository issues or ask a maintainer which task would be most useful.
2. Fork the repository and create a focused branch for your change.
3. Make the change and run the relevant checks, such as `npm run lint` or `npm run build`.
4. Open a pull request against the project repository and describe the change and checks you ran.

Please coordinate with a maintainer before changing database schemas, access policies, role behavior, or shared Supabase setup. These changes can affect deployed data and permissions.
