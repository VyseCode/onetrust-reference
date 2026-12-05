# Trust Center — Privacy Operations Reference

A fictional OneTrust-inspired privacy-program workspace built to demonstrate privacy inventory and review workflows. The UI, records, and statuses are original and illustrative; this is not OneTrust software.

## What’s included

- Privacy program dashboard with request, inventory, assessment, and acknowledgment summaries.
- Data-system inventory and processing-activity register with create/edit flows for synthetic systems, categories, purposes, legal bases, retention, transfers, regions, risk labels, and owners.
- Simulated access, delete, export, and correction request queue with a four-step processing checklist and guarded completion status.
- Editable privacy impact and vendor assessment records.
- Mock consent categories, preference toggles, category creation, consent-center preview, and synthetic preference history.
- Policy register with locally tracked demo acknowledgments, plus an audit-history view.
- Workspace-wide search, loading/empty/error states, responsive navigation, and MongoDB persistence.

## Run locally

Requirements: Node.js 20.9+ and a local MongoDB server.

```bash
npm ci
cp .env.example .env.local
npm run seed
npm run dev
```

Open [http://127.0.0.1:4051](http://127.0.0.1:4051). The default database is `onetrust_ref` at `mongodb://127.0.0.1:27017/onetrust_ref`; `MONGODB_URI` can override it for local development.

`npm run seed` uses stable keys and insert-only upserts. It is safe to run repeatedly and does not drop, clear, or reset the database. User-created records and edits are preserved.

For production mode:

```bash
npm run build
npm start
```

The provided start and dev scripts bind to `127.0.0.1:4051`. Keep this single-user, unauthenticated reference local; it is not designed for public deployment.

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run test:browser
npm run build
```

`npm run test:browser` expects the production server to be running on port 4051 and a local Chrome/Chromium executable. Set `CHROME_EXECUTABLE` if the executable is elsewhere.

## Data, safety, and scope

- All example organizations, teams, people, subject labels, policies, systems, and events are fictional.
- Privacy-request records are simulations only. Do not enter real names, email addresses, account identifiers, request details, or other personal or confidential information.
- “Delete,” “access,” “export,” and related statuses only update local demo workflow records. They do not act on real systems or fulfill actual data-subject requests.
- The app provides no legal advice, compliance representation, or determination. Risk labels, legal bases, retention periods, and statuses are illustrative examples, not recommendations.
- No external APIs, identity provider, analytics, cookie service, vendor service, or notification provider is connected. Consent preferences are mock MongoDB records; no cookies are set or read.
- The audit history is a local application log, not tamper-proof evidence or a compliance audit trail.
- There is no authentication or authorization. The app binds to loopback by default and should remain local.

## Architecture

- Next.js App Router, React, TypeScript, Tailwind CSS 4.
- Modular Mongoose models, MongoDB connection helper, Zod request schemas, and service-layer persistence.
- Thin resource handlers under `app/api/[resource]`.
- Data is persisted in separate collections for systems, processing activities, privacy requests, assessments, consent configuration/events, policies, and audit events.
