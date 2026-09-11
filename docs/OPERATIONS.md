# NG Financial Services — operations

## Current deployment
The review application runs on Sites using Vinext, Cloudflare Workers and a D1 relational database. It is not a Hostinger/PostgreSQL deployment. Source modules separate customer content, lead storage, access checks and integrations. Do not direct the recovered domain to the preview until business review and hosting decisions are completed.

Owner accounts: shivamshukl280@gmail.com and ngfinance212@gmail.com. Advisor: riasathwara191@gmail.com. Hosted sign-in uses ChatGPT. The advisor sees and edits assigned leads only; either owner account sees all leads and edits content. Site-level private access is separate from application permissions: each person also needs access granted to the private Site before using it. The local test identity is available in development only.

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

## Domain and launch dependencies
ngfinance.co.in is not recovered. Obtain registrar and registrant details from the former website builder. Verify domain control before any DNS change. Hostinger access, database provisioning, approved WhatsApp setup, Google credentials and public launch review remain external prerequisites.
