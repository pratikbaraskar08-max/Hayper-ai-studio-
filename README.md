# HAYPER AI

A mobile-friendly AI workspace with a separate HAYPER AI Admin application.

## Applications

- Public app: repository root
- Admin app: `admin/` (separate Next.js application)

## Public app local development

Requirements: Node.js 20.9+ and npm.

```bash
npm install
cp .env.example .env.local
# Set OPENAI_API_KEY in .env.local (server-side only)
npm run dev
```

Open http://localhost:3000.

## Admin app local development

```bash
cd admin
npm install
npm run dev
```

Open http://localhost:3001.

## Environment

- `OPENAI_API_KEY`: server-only provider key for the public chat endpoint.
- `OPENAI_MODEL`: optional model name; defaults to `gpt-4o-mini`.

Never put provider secrets in `NEXT_PUBLIC_*` variables or commit local environment files.

## Database foundation

An initial Supabase/PostgreSQL schema with row-level security policies is in `supabase/migrations/0001_hayper_core.sql`. It has not yet been applied to a live Supabase project or tested against real user accounts.

## Current status

See [docs/BUILD_STATUS.md](docs/BUILD_STATUS.md). The public chat UI and API scaffold exist; live AI calls require a provider key. Authentication, durable chat history, memory APIs, search, media generation, payments and production deployment remain incomplete. Admin UI is a scaffold and must not be treated as a secure live console until server-side admin authentication and role checks are implemented.
