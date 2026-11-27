# AGENTS.md — OnlineHome + JobSewa Unified Super Repo

> **Save Tokens First**: Read `@SPEC.md`, `@BUSINESS_LOGIC.md`, and `@DATABASE_SCHEMA.md` at the repo root before exploring files or making schema/business assumptions.

---

## 1. Architecture: Flat Unified `pnpm` Super Repo (Zero `packages/*/package.json`, Zero Turborepo)

**OnlineHome Total** powers four clients from one clean super repo backed by one Supabase project (`edprxvdtxhpeoxztcmon`), one Prisma schema (`shared/db`), one server domain core (`shared/core`), and one versioned Hono REST API (`/api/v1/*` inside `web/`):

1. **Web App 1 & 2 (`web/`)**: Single Next.js 16 + React 19 + Tailwind v4 app serving BOTH domains via `web/proxy.ts` with separated OnlineHome and JobSewa folders:
   - **`onlinehome.com.np`** (`/en/*`, `/ne/*`, `web/app/(onlinehome)/*`, `web/components/onlinehome/*`, `web/lib/onlinehome/*`): Real Estate (Rent/Buy/Sell/Requests), Home Maintenance (`/services`), Admin & Field Agent desks.
   - **`jobsewa.org`** (`/en/*`, `/ne/*`, `web/app/jobs/*`, `web/components/jobsewa/*`, `web/lib/jobsewa/*`): Dedicated JobSewa portal routed automatically by `web/proxy.ts` (`jobsewa.org/{locale}/* → /{locale}/jobs/*`), with Cross-Domain One-Time Token Handoff SSO.
2. **Mobile App 1 (`mobile-onlinehome/`)**: Full Expo Managed + Expo Router super-app (`scheme: onlinehome`, `np.com.onlinehome.app`) covering Properties, Home Maintenance, Jobs, eSewa/Khalti WebView payments, EN/NE toggle, and Expo Push Notifications.
3. **Mobile App 2 (`mobile-jobsewa/`)**: Standalone JobSewa Expo Router app (`scheme: jobsewa`, `org.jobsewa.app`) mounting `shared/mobile-features` directly with zero duplicated business logic.

---

## 2. Super-Repo Layout (1 Root `package.json` + 3 Thin App Manifests Only)

```text
web/                  # Next.js 16 dual-domain web app + Hono /api/v1/* + proxy.ts
├── app/(onlinehome)/ # OnlineHome routes (rent, sell, services, admin, agent, legal)
├── app/jobs/         # JobSewa routes (jobsewa.org/* — browse, hire, dashboard, legal)
├── components/
│   ├── onlinehome/   # OnlineHome UI components
│   └── jobsewa/      # JobSewa UI components (isolated)
└── lib/
    ├── onlinehome/   # OnlineHome mail & listings helpers
    └── jobsewa/      # JobSewa support, notifications & routes helpers

mobile-onlinehome/    # Expo React Native app (np.com.onlinehome.app)
mobile-jobsewa/       # Expo React Native app (org.jobsewa.app)

shared/               # Plain TypeScript shared modules (ZERO package.json files!)
├── db/               # Prisma 6 schema, SQL migrations, Kathmandu seed, singleton client
├── schemas/          # Zod v4 contracts, DTOs, enums, Nepal constants
├── i18n/             # Shared EN/NE dictionaries + pickLocalized + formatNpr
├── core/             # Server-only domain services (Auth/RBAC/SSO, Properties, Jobs, Maintenance, Payments, Uploads)
├── api-client/       # Typed HTTP client shared across Web & both Expo apps
├── mobile-ui/        # Themed React Native primitives for OnlineHome & JobSewa
├── mobile-features/  # Shared Expo screens (Auth, Jobs, Employer Studio, Profile/CV, Payments, Account)
└── tsconfig/         # Shared TypeScript presets
```

---

## 3. Commands (Run From Repo Root)

- `pnpm web` / `pnpm dev` — Starts `web/` on `http://localhost:3000` (`http://jobsewa.localhost:3000` tests standalone `jobsewa.org` routing locally).
- `pnpm mobile` / `pnpm mobile:onlinehome` — Starts `mobile-onlinehome/` in Expo.
- `pnpm mobile:jobs` / `pnpm mobile:jobsewa` — Starts `mobile-jobsewa/` in Expo.
- `pnpm db:generate` — Generates Prisma Client from `shared/db/prisma/schema.prisma`.
- `pnpm db:migrate` — Applies idempotent additive foundation SQL migration to Supabase.
- `pnpm db:seed` — Idempotently seeds bilingual Kathmandu locations, Home Maintenance categories, default Kalanki tech team, and backfills `user_capabilities`.
- `pnpm typecheck` — Generates Prisma client and typechecks `web`, `mobile-onlinehome`, `mobile-jobsewa`, and all `shared/*` modules.
- `pnpm lint` — Runs ESLint on `web/`.
- `pnpm build` / `pnpm deploy` — Builds Next.js web app or deploys to Cloudflare Workers.
- `pnpm build:jobsewa:aab` / `pnpm build:onlinehome:aab` — Triggers production Android `.aab` EAS builds.

---

## 4. Non-Negotiable Rules

1. **Strictly NO Phone/SMS Authentication**: Use **100% Supabase Auth with Email/Password, Google OAuth, and Facebook OAuth only**. Never re-introduce SMS OTP auth or legacy raw JSON `session` cookies.
2. **External `ROOMSEWA_API_BASE_URL` is Strictly Receive-Only (`GET` Only)**: Never send `POST`, `PUT`, `PATCH`, or `DELETE` to `https://api.roomsewa.com.np/rsewa/api/v1/business/jobs`.
3. **Contact Privacy Gates**:
   - `listing.gharbeti_number` and `listing.real_address_` are strictly restricted to `admin` and `field_agent` capabilities.
   - Job applicant `phone` and `email` are strictly masked for employers unless `job_vacancy_unlocks.isUnlocked === true` (or caller is `admin` / `field_agent` / `support_admin`).
4. **JobSewa Module Isolation**: Keep `web/app/jobs/*`, `web/components/jobsewa/*`, and `web/lib/jobsewa/*` isolated from `web/components/onlinehome/*` and `web/lib/onlinehome/*`, and keep mobile JobSewa features inside `shared/mobile-features`.
5. **Single Root `.env` File**: `.env` lives strictly at the repo root (no duplicate `.env` files or symlinks inside `web/`, `mobile-*`, or `shared/` — Next.js, Prisma, and both Expo `app.config.ts` read only what they need directly from `./.env`). Sync across computers using the AES-256-GCM vault (`pnpm env:lock` / `pnpm env:unlock` via `.env.enc`).
6. **Domain & Locale Routing Lives in `web/proxy.ts`**: Always use `<JobLink>` / `useJobPath()` inside JobSewa and `localizePath()` / `PortalHandoffLink` inside OnlineHome.
7. **Strict Brand Email & SMTP Separation**:
   - **OnlineHome (`onlinehome.com.np` web + `mobile-onlinehome/`)**: `onlinehome.com.np@gmail.com` (`EMAIL_SERVER_*`, `GMAIL_*`, `ONLINEHOME_ADMIN_EMAIL*`, OnlineHome legal/contact pages).
   - **JobSewa (`jobsewa.org` web + `mobile-jobsewa/`)**: `jobsewa1@gmail.com` (`SMTP_*`, `JOBSEWA_FROM_*`, `ADMIN_ALERT_EMAILS`, `ADMIN_SUPPORT_EMAILS`, `VAPID_SUBJECT`, JobSewa legal/contact pages & Play Store listing).
   - **Play Console & Expo Developer Owner (`ashokabrother@gmail.com`)**: Personal Google Play Console (`6338231871951204787`) & Expo `owner: "ashokabrother"` ONLY — never used in app contact emails, SMTP, or `.env`.
