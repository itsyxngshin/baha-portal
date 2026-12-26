# BAHA Portal

Web portal for **BAHA (Banta ng Agos Flood Height Assessment)**, street-level flood navigation for Naga City, by The Gastos Committee (TGC Systems Solutions).

## What's inside

- **Public pages:** overview, project details, presale, news, changelog, team and privacy
- **Admin portal:** inquiries, news, changelog, team, accounts and audit log
- **Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, Better Auth, PostgreSQL (MySQL migrations also included)

## Getting started

You need Node.js 20.9 or newer and npm.

```bash
git clone https://github.com/itsyxngshin/baha-portal.git
cd baha-portal
npm install
npm run dev
```

Open http://localhost:3000. No database is needed to preview the public pages, because content defaults to mock data.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Run the production build |
| `npm run lint` | Run ESLint |

## Environment variables

Put these in `.env.local`. Never commit that file.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public address of the site |
| `DATABASE_URL` | Database connection string |
| `DATABASE_URL_UNPOOLED` | Direct connection for migrations and admin setup (optional) |
| `DB_DIALECT` | `postgres` or `mysql` |
| `DATABASE_SSL` | Set to `disable` for a local database without SSL |
| `BETTER_AUTH_SECRET` | Long random secret for sign-in |
| `BETTER_AUTH_URL` | Base address used for sign-in |
| `DATA_MODE_TEAM`, `DATA_MODE_NEWS`, `DATA_MODE_CHANGELOG`, `DATA_MODE_INQUIRIES`, `DATA_MODE_AUTH`, `DATA_MODE_VISITS` | Set to `db` to use the database for that feature |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET`, `TURNSTILE_ALLOWED_HOSTNAMES` | Cloudflare Turnstile bot protection |
| `AUDIT_IP_SALT` | Salt for IP addresses in the audit log |
| `ALLOWED_ACTION_ORIGINS` | Comma-separated origins allowed to call server actions |
| `BUILD_TARGET` | Set to `standalone` for a self-hosted build |

## Database setup

With `DATABASE_URL` set in `.env.local`:

```bash
node --env-file=.env.local scripts/migrate.mjs         # create tables
node --env-file=.env.local scripts/migrate.mjs --seed  # optional sample data
```

To create the first admin (PostgreSQL), also set `ADMIN_EMAIL`, `ADMIN_NAME` and `ADMIN_PASSWORD` (at least 12 characters):

```bash
node --env-file=.env.local scripts/create-admin.mjs
```

Remove `ADMIN_PASSWORD` from the file afterwards.

## Updating branding and team

| Item | Location |
| --- | --- |
| Logo | `public/images/logo.png` |
| Browser tab icon | `src/app/favicon.ico` |
| Social share image | `src/app/opengraph-image.tsx` |
| Team photos | `public/images/team/` |
| Team details (mock mode) | `TEAM_MEMBERS` in `src/lib/data.ts` |

When `DATA_MODE_TEAM=db`, manage the team at `/admin/team` instead.

## Project structure

```
src/app         pages and API routes
src/components  UI components
src/actions     server actions
src/lib         data access, auth and shared content
db/migrations   SQL schema and seed data
scripts         migration and admin setup
```
