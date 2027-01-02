# HAYPER AI

A mobile-friendly AI workspace with a separate administration application planned.

## Current milestone

- Branded HAYPER AI chat workspace UI.
- Original purple robot SVG mark.
- Server-side OpenAI-compatible chat endpoint.
- Responsive layout.
- Separate development branch: `hayper-ai-build`.

## Requirements

- Node.js 20.9+
- npm
- An AI provider API key for live chat

## Run locally

```bash
npm install
cp .env.example .env.local
# Add OPENAI_API_KEY to .env.local
npm run dev
```

Open http://localhost:3000.

## Environment

- `OPENAI_API_KEY`: server-only provider key.
- `OPENAI_MODEL`: optional model name; defaults to `gpt-4o-mini`.

Never put provider secrets in `NEXT_PUBLIC_*` variables or commit `.env.local`.

## Important status

Authentication, database-backed history and memory, file storage, web search, image/video/voice providers, subscriptions, admin authentication and deployment are not connected in this initial scaffold. The separate admin UI scaffold is present under `admin/`. UI labels are not claims that these integrations are operational.

## Planned architecture

- `apps/web`: public HAYPER AI application (current scaffold is at repository root).
- `apps/admin`: separate HAYPER AI Admin application.
- PostgreSQL/Supabase for accounts, chat history, memory and subscriptions.
- Server-side AI provider adapters and tool execution with authorization.
