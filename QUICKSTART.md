# OnlineHome + JobSewa — Quickstart (Unified Super Repo & Play Store)

## 1. Single Root `.env` (Zero Duplicate `.env` Files!)
There is **only ONE `.env` file** in the entire repository: `./.env` at the repo root.
- **Next.js (`web/`)** reads `./.env` automatically via `web/next.config.mjs`.
- **Prisma (`shared/db/`)** reads `./.env` automatically via `shared/db/scripts/run-with-root-env.mjs`.
- **Both Expo Mobile Apps** (`mobile-onlinehome/` & `mobile-jobsewa/`) read **only safe public keys** (`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `EXPO_PUBLIC_*`) from `./.env` in local dev — server secrets (`DATABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, etc.) are never bundled into mobile apps.

---

## 2. Sync `.env` Across Computers via GitHub (Encrypted `.env.enc`)

Plaintext `.env` stays gitignored. Commit the AES-256-GCM encrypted `.env.enc`:

```bash
# Lock after editing .env
pnpm env:lock
git add .env.enc && git commit -m "Update encrypted env vault" && git push

# Unlock on another computer
git pull && pnpm install && pnpm env:unlock
```

---

## 3. Daily Commands (Run From Repo Root)

```bash
# Start OnlineHome + JobSewa Web App (http://localhost:3000)
pnpm web

# Start OnlineHome Expo Mobile App
pnpm mobile:onlinehome

# Start JobSewa Expo Mobile App
pnpm mobile:jobsewa

# Typecheck web + both mobile apps + all shared modules
pnpm typecheck
```

---

## 4. Building & Deploying to Google Play Store

```bash
# OnlineHome App (np.com.onlinehome.app)
pnpm build:onlinehome:aab

# JobSewa App (org.jobsewa.app)
pnpm build:jobsewa:aab
```

In Expo Dashboard (per project), set only `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`. No root `.env` is ever uploaded to Google Play!
