# NG Financial Services

Customer website and private owner/advisor enquiry management application.

## Run locally
Node 22.13+ is required. Install with `npm run install:ci`, generate schema migrations with `npm run db:generate`, build with `npm run build`, and apply the generated SQL locally as documented in `docs/OPERATIONS.md` and the Sites deployment workflow. Run `npm run dev` for development. `npm start` previews the built Worker locally; it is not a Hostinger Node production start command.

## Tests
`node --test tests/calculations.test.mjs`
`npm run lint`
`npm run build`

## Structure
`app/`: public routes, protected owner routes and server APIs.
`components/`: customer forms, calculators, owner interface and shared UI.
`lib/`: catalog, database access, permissions, integrations and calculations.
`db/schema.ts` and `drizzle/`: Sites database schema and migrations.
`public/brand/`: user-supplied logo and profile.
`docs/`: integration operations and the separate Hostinger migration path.

## Credentials and limitations
Copy `.env.example` to an ignored local environment file as needed. Configure hosted secrets through Sites. No WhatsApp, Google Sheets, analytics or Gemini credentials are included. Unconfigured integrations report NOT CONFIGURED. The current target is Sites/D1, not Hostinger/PostgreSQL. See `docs/HOSTINGER.md` for the explicit boundary and remaining production prerequisites.
