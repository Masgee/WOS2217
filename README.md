# State 2217 · Whiteout Survival Community Website

Official community hub for **Whiteout Survival State #2217** — alliances, NAP rules, event schedule (auto-converted to local time), guides, Hall of Fame, and transfer applications.

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 15 (App Router)** + React 19 + TypeScript | Server-rendered, fast, easy to deploy (Vercel / any Node host) |
| Database | **Prisma ORM** + **PostgreSQL** | Ready for Vercel (Neon / Supabase / any Postgres) |
| Validation | **Zod** | Shared schemas for API + forms |
| Styling | Plain CSS with design tokens (`src/app/globals.css`) | No framework lock-in; theme changes in one place |

## Getting started

```bash
cd wos-state-2217
npm install
cp .env.example .env      # (Windows: copy .env.example .env)
npm run setup             # create DB tables + seed placeholder data
npm run dev               # http://localhost:3000
```

Useful scripts:

- `npm run db:studio` — visual DB editor (edit alliances, events, rules… without code)
- `npm run db:reset` — wipe DB & re-seed
- `npm run build && npm start` — production build

## Project structure

```
prisma/
  schema.prisma        # Data models (StateInfo, Alliance, Event, Rule, Guide, SvsRecord, President, TransferApplication)
  seed.mjs             # Placeholder content — replace with real state data
src/
  app/
    page.tsx           # Home: hero, countdown, stats, announcements, events, top alliances
    alliances/         # Alliance directory + power ranking
    rules/             # Rules & NAP with sticky table of contents
    events/            # Event calendar (local time + live UTC clock)
    guides/            # Guide list + /guides/[slug]
    hall-of-fame/      # Presidents + SvS history
    transfer/          # Why 2217 + transfer application form
    api/               # REST endpoints (see below)
  components/          # Header (responsive popover nav), Countdown, LocalTime, cards, form…
  lib/                 # prisma client, queries, validation, formatting, site config
```

## API

| Method | Route | Auth |
|---|---|---|
| GET | `/api/health` | public |
| GET | `/api/announcements`, `/api/alliances`, `/api/events` | public |
| POST | `/api/announcements`, `/api/alliances`, `/api/events` | `x-admin-token` header |
| POST | `/api/transfer` | public (validated + honeypot) |
| GET | `/api/transfer?status=pending` | `x-admin-token` header |

Example:

```bash
curl -X POST http://localhost:3000/api/announcements \
  -H "Content-Type: application/json" -H "x-admin-token: dev-admin-token-2217" \
  -d '{"title":"Bear Hunt moved","body":"Now at 14:00 UTC","level":"event"}'
```

## Customizing

- **Branding / navigation** → `src/lib/site.ts`
- **Colors, fonts, spacing** → tokens at the top of `src/app/globals.css`
- **Content** → database (`npm run db:studio`) or the API

## Deploying to Vercel

1. Create a free PostgreSQL database (e.g. [Neon](https://neon.tech) or [Supabase](https://supabase.com)) and copy its connection string.
2. Push this folder (`wos-state-2217`) to a GitHub repository.
3. Import the repository in Vercel and set **Environment Variables**:
   - `DATABASE_URL` — your PostgreSQL connection string
   - `ADMIN_TOKEN` — a long random secret string
4. Push the schema and seed initial data once from your local machine:
   ```powershell
   $env:DATABASE_URL="postgresql://user:pass@host/dbname?sslmode=require"
   npm run db:push
   npm run db:seed
   ```
5. Click **Deploy** in Vercel (`npm run build` automatically runs `prisma generate && next build`).

## Upgrade roadmap

1. **Admin dashboard** (`/admin`) with login (Auth.js / NextAuth + Discord OAuth for R4/R5)
2. **PostgreSQL** for production (`provider = "postgresql"` in `schema.prisma`, then `npm run db:migrate`)
3. **Markdown guides** with a sanitizing renderer
4. **Calculators** (speedups, Fire Crystal, troop training)
5. **Bilingual UI** (English / Bahasa Indonesia) via `next-intl`
6. **Discord webhook** — notify council on new transfer applications
7. **Minister appointment booking** for SvS prep days
