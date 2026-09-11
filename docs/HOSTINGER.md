# Hostinger deployment path — explicit compatibility boundary

The current Sites artifact is Cloudflare Worker output. Do not upload it to Node.js hosting and expect it to run. The current application uses D1 prepared statements and dispatch-owned ChatGPT identity headers.

To create the requested independent Hostinger/PostgreSQL production deployment:

1. Confirm the purchased plan supports a persistent Node.js application or provision an appropriate VPS, and select a PostgreSQL service with backups.
2. Build a separate Next.js Node deployment target from these React pages. Replace `lib/db.ts` with a PostgreSQL/Prisma repository and generate equivalent PostgreSQL migrations. Port queries deliberately, including placeholder syntax and transactional batches. D1 migration files are not PostgreSQL migrations.
3. Replace the Sites authentication adapter with an independently configured identity provider and explicit owner/advisor roles. Never trust public requests supplying `oai-authenticated-user-*` headers on Hostinger.
4. Provision environment secrets outside Git, define the production origin, and configure secure sessions, HTTPS, an integration worker/retry schedule and backup recovery.
5. Migrate existing records with a reconciled export/import; preserve IDs, consent records, notes, assignments and timestamps.
6. Repeat enquiry, role-isolation, integration, mobile and restore tests on the actual Hostinger target before pointing the domain.

No Hostinger-specific runtime, Prisma schema or deployment has been represented as complete. This guide is a migration plan, not a claim of drop-in compatibility. The current Sites preview is independently useful for reviewing the customer and owner workflows.
