# Faura Farmer mobile

This Expo Router workspace is local-first. Accounts, categories, transactions,
tombstones, the sync cursor, and outbox mutations live in SQLite; only opaque refresh
tokens, access-session metadata, and app-lock settings use Expo SecureStore. When the
app returns from the background after the chosen lock delay (1, 5, 15, or 30 minutes,
default 15), it asks the operating system for biometric authentication with
device-passcode fallback.

## Commands

Run these from the repository root after `pnpm install`:

| Command | Description |
| --- | --- |
| `pnpm --filter @faura-farmer/mobile start` | Start the Expo dev server |
| `pnpm --filter @faura-farmer/mobile test` | Run the Jest suite |
| `pnpm --filter @faura-farmer/mobile typecheck` | Type-check the app |

Use a development build for iOS Face ID testing; Expo Go cannot exercise that path
reliably.

## Connecting to an API

Online workspaces sync through the web app's mobile API. Set `EXPO_PUBLIC_API_URL` in
`apps/mobile/.env.local` to a local server or an approved Vercel Preview URL, then
restart Expo. The app shows a configuration error when the value is missing or is not
a complete URL. Do not point development builds at Production.

The web environment it talks to must set `MOBILE_API_ENABLED=true` and a
`MOBILE_AUTH_SECRET` of 32 or more characters. Otherwise every mobile endpoint
returns 404 and the app reports that sync is unavailable.

## Build switches

`app.config.js` reads two environment variables at build time:

| Variable | Values | Effect |
| --- | --- | --- |
| `FAURA_APP_MODE` | `online` (default), `offline` | `offline` builds a local-only app named "Faura" with package `com.faura.farmer.local` and its own URL scheme, so it installs alongside the online app. Online builds keep both online and local workspaces. |
| `FAURA_APK_VARIANT` | unset, `arm64`, `compat` | When set, limits Android ABIs (`arm64-v8a`, or `armeabi-v7a` plus `arm64-v8a`) and turns on release minify and resource shrinking. |

## EAS build profiles

| Profile | Mode | API URL | APK variant |
| --- | --- | --- | --- |
| `preview` | online | from your environment | all ABIs |
| `production` | online | `https://faura-farmer.vercel.app` | `arm64` |
| `production-compat` | online | `https://faura-farmer.vercel.app` | `compat` |
| `offline-friends` | offline | none | `arm64` |

All profiles build internal-distribution Android APKs. Building or publishing a
release is a user-controlled step.

## Sync ordering

Each local CRUD write and outbox entry is committed together. Sync refreshes tokens
when needed, pushes FIFO mutation IDs, records accepted or rejected receipts, pulls
canonical changes, then reconciles the SQLite tables and cursor in one transaction.
Deleted records remain as local tombstones until canonical changes are applied, so a
stale device cannot recreate a deleted record with the old ID.
