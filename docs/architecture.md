# Architecture overview

A short map of how the current system fits together. Domain terms are defined in
[`CONTEXT.md`](../CONTEXT.md), and decisions are recorded in [`adr/`](adr/). The older
Phase 1 architecture write-up is kept for history in
[`archive/ARCHITECTURE.md`](archive/ARCHITECTURE.md).

```text
  Next.js web app (apps/web)            Expo mobile app (apps/mobile)
  server pages + client widgets         SQLite workspace + outbox
            |                                      |
            | Auth.js cookie session               | bearer access token
            v                                      v
  /api/* Route Handlers            /api/mobile/v1/* (auth, profile, reports, sync)
            \                                      /
             v                                    v
        lib/queries.ts (reads), lib/services/* (writes), lib/mobile/*
                               |
                               v
             @faura-farmer/database: Prisma 6 + PostgreSQL (Supabase)

  Shared: @faura-farmer/types (models, Zod schemas, mobile contracts, backup format)
          @faura-farmer/config (design tokens, Tailwind preset)
```

## Web (`apps/web`)

- Next.js 15 App Router. The `(dashboard)` route group holds dashboard, accounts,
  transactions, budgets, recurring rules, reports, debts, categories, and profile.
  The `(auth)` group holds sign-in, registration, and password reset.
- **Reads:** server components call `src/lib/queries.ts` with the session user and pass
  serialized data to client components as props.
- **Writes:** client components call Route Handlers under `src/app/api/*`. Each handler
  authenticates with Auth.js, validates the body with Zod schemas from
  `@faura-farmer/types`, scopes every query by the user, and responds through
  `src/lib/http.ts`. Recurring rules and debts have services in `src/lib/services/`.
- **Money:** amounts are Prisma `Decimal` values and cross client boundaries as decimal
  strings. A transfer is two rows sharing a `transferGroupId`, with `outgoing` and
  `incoming` roles.
- **Data movement:** CSV import and export (`src/lib/csv/`) and portable financial
  backup export and additive restore (`src/lib/backup/`, `/api/backup/*`).

## Mobile (`apps/mobile`)

- Expo 55 and Expo Router. All workspace data lives in on-device SQLite
  (`src/data/`). A device can hold an online workspace tied to an account, a local
  workspace with no account, or both. An offline build (`FAURA_APP_MODE=offline`) has
  only the local workspace.
- **Sync** (`src/sync/`): every local write is stored together with an outbox mutation.
  A sync run refreshes tokens if needed, pushes outbox mutations in order, then pulls
  canonical changes after the stored cursor and applies them in one SQLite transaction.
- **Auth:** short-lived signed access tokens plus opaque refresh tokens. Tokens and
  app-lock settings live in Expo SecureStore. A biometric or passcode lock applies
  after the chosen background delay.
- **Backup:** the same portable backup format as the web app (`src/backup/`), restored
  additively into the current workspace.

## Mobile API (`apps/web/src/app/api/mobile/v1`)

- Disabled (404) unless `MOBILE_API_ENABLED=true` and a 32+ character
  `MOBILE_AUTH_SECRET` are set.
- `MobileSession` stores hashed refresh tokens per device. `MobileMutation` stores
  idempotency receipts per client mutation ID. `MobileSyncChange` is the per-user change
  feed, including tombstones, that `sync/pull` reads by cursor.

## Packages

| Package | Role |
| --- | --- |
| `@faura-farmer/database` | Prisma schema, migrations, and the shared client |
| `@faura-farmer/types` | Shared models, Zod schemas, currency helpers, debt ledger rules, mobile contracts, backup format |
| `@faura-farmer/config` | Design tokens and the Tailwind preset used by the web app |

## Hosting

Vercel hosts the web app and API. Supabase hosts production PostgreSQL. Android APKs
are built with EAS (see [`apps/mobile/README.md`](../apps/mobile/README.md)).
Deployments, production environment changes, and migrations are user-controlled.
