# NG Financial Services — operations

## Current deployment
Production runs on Cloudflare Workers with Vinext and D1 at https://ngfinance.co.in.

Owner accounts: shivamshukl280@gmail.com and ngfinance212@gmail.com. Advisor: riasathwara191@gmail.com. Google verifies the account email. The advisor sees and edits assigned leads only; either owner account sees all leads and edits content. The local test identity is available in development only.

## Production launch checklist
- Create a Google OAuth Web application with the exact redirect URI https://ngfinance.co.in/api/auth/google and external audience. Add all three accounts as test users during testing. Store GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET and ADMIN_SESSION_SECRET (32 random bytes encoded as hex) as production Worker secrets. Deploy the updated Worker. Check both roles, an unlisted account and sign-out. Sessions expire after eight hours. Rotate ADMIN_SESSION_SECRET to invalidate all sessions.
- Keep the public application and its database on the same Cloudflare deployment. Confirm the `DB` D1 binding is attached and apply every migration before accepting enquiries. Never connect a public app directly to the local `.wrangler` database.
- Confirm `cf-connecting-ip` is present on production requests. Enquiry submission fails closed if it is missing rather than sharing one rate-limit bucket among all visitors. Add Cloudflare WAF/rate-limiting rules for public form traffic and monitor 429/503 rates.
- Set `TRUSTED_FRAME_ANCESTORS` only when the Sites owner/admin UI must be embedded by a separate origin. Use a comma-separated list of exact HTTPS origins (no paths or wildcards), and confirm each origin is the intended Sites parent. Leave it empty for same-origin-only framing.
- Use the production HTTPS origin, review DNS and domain ownership, and verify the response security headers before launch. HSTS is emitted only on production HTTPS requests.
- Configure and test D1 backups before collecting real enquiries. Protect exported SQL as sensitive customer data; restrict who can download it and store it outside the web root and source repository.
- Have the business approve the privacy notice, lawful basis/consent wording, retention period, deletion/correction workflow, service descriptions, professional titles and office details. These legal and business choices cannot be safely inferred from code.
- Rotate any credentials that may have been used outside a secret manager. Store production credentials in the Sites/Cloudflare secret store, never in Git or public build variables.

## Daily use
Open Owner application, review New enquiries and Follow-ups due, assign enquiries, contact the customer and record the next follow-up. Use status and closure reason consistently. Document checkmarks record receipt; this release does not store uploaded documents. Export this page downloads only the current 25-row filtered page, not the entire database.

## Google Sheets
Create a spreadsheet and a tab named Leads. Row 1 columns: Reference, Created, Name, Mobile, Email, Service, City, Source, Status, Advisor, Follow-up. The current implementation appends the initial lead snapshot, not ongoing status updates. Share only this spreadsheet with the service-account email. Enable Sheets API and set GOOGLE_CLIENT_EMAIL, GOOGLE_PRIVATE_KEY and GOOGLE_SHEET_ID as secure runtime settings. Private keys must not be committed. Test a synthetic enquiry, verify the exact row and clean the test data before customer use.

## WhatsApp
Use the official Business Cloud API. Set WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_API_VERSION, WHATSAPP_TEMPLATE_NAME, WHATSAPP_TEMPLATE_LANGUAGE and WHATSAPP_RECIPIENT_1. Approve a template with four body parameters in this order: reference, service, customer name, mobile. Complete the applicable recipient opt-in and provider setup. SENT means accepted by the API, not delivered/read; delivery receipts require a future webhook. The current adapter alerts the primary recipient only. The advisor's manual WhatsApp action opens a message for human review.

## Failure handling
The database saves before integration requests. PENDING, SENDING, FAILED, NOT CONFIGURED and SUCCESS/SENT are separate states. Retry in lead details attempts only pending/failed work. A network timeout after remote acceptance can cause uncertain delivery; reconcile Sheets rows by reference before retrying to avoid duplicates. An interrupted SENDING record must be reconciled by an administrator. There is no automatic background retry scheduler in this release. Do not describe unconfigured integrations as tested or active.

## Content
Services are initially supplied from the approved profile; database overrides add, edit or hide them. Blog, FAQ and genuine testimonial content is stored in the database and rendered as plain text, not executable HTML. Service editing uses category, checklist and optional-question fields. Site-wide contact details and advisor permissions currently live in the source configuration.

## Privacy and security
Enquiry forms require contact consent, validate on the server, use prepared statements and rate limits, and enforce same-origin writes. Private routes check identity and role server-side. Do not store tokens, full bank details or sensitive documents in notes. No advertising pixel is active. The service worker does not cache customer records or API responses. Before public launch, have the business approve privacy wording, retention periods, service descriptions, professional roles and office details. Set a backup/export and tested restore policy with the selected production database provider.

Production responses set a Content Security Policy, MIME-sniffing protection, referrer and permissions policies, and clickjacking protection. The CSP permits inline scripts for compatibility with the current rendered app; it is not a substitute for preventing unsafe HTML/script injection. Same-origin framing is allowed for `/admin`. If Sites embeds that page from another origin, configure only the exact trusted parent origin(s) using `TRUSTED_FRAME_ANCESTORS` and test the resulting `frame-ancestors` policy. HSTS is sent only for HTTPS production requests and intentionally does not include subdomains.

### Cloudflare D1 backup and restore
1. In the Cloudflare dashboard, enable the available D1 automatic/time-travel backup options for the production database and choose a retention period suitable for the business. Confirm the account/plan provides the selected recovery window.
2. Before schema changes and on a regular schedule, export the remote database with Wrangler, for example: `npx wrangler d1 export DB --remote --output .\backups\ng-financial-services-YYYY-MM-DD.sql`. Run this from a trusted machine authenticated to the correct Cloudflare account. Do not commit exports; they contain personal information.
3. Store an encrypted copy in restricted backup storage separate from the production account. Record who can restore it and periodically verify that the backup is readable.
4. Test restore into a separate, non-production D1 database first. Review Cloudflare's current D1 restore/import guidance for the account and schema before running SQL; never test by overwriting the only production database.
5. Record the recovery date, row counts and outcome, then securely remove temporary local exports when they are no longer needed.

Backups, WAF rules, Cloudflare secrets, gateway header filtering, domain routing and business/legal approvals are platform/account tasks; changing application code alone cannot complete or verify them.

## Domain and launch dependencies
ngfinance.co.in is not recovered. Obtain registrar and registrant details from the former website builder. Verify domain control before any DNS change. Hostinger access, database provisioning, approved WhatsApp setup, Google credentials and public launch review remain external prerequisites.
