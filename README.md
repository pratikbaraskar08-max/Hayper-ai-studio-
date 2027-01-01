# HAYPER AI

Public HAYPER AI React + Vite frontend foundation.

## Run locally
- Install Node.js 18 or later.
- Run `npm install`.
- Copy `.env.example` to a private `.env` file and set `OPENAI_API_KEY` and `OPENAI_MODEL` on the server only. Never commit `.env`.
- Run `npm run dev` (starts the Express API and Vite development middleware).
- Run `npm test` for automated safety/navigation checks.
- Run `npm run build`.

## Included in this foundation
- Responsive purple workspace with mobile navigation.
- Home dashboard and local chat preview.
- Distinct module preview workspaces for web search, deep research, code, image, video, voice, documents, agents, files, projects and history, each with an honest provider/storage status and local sample-prompt handoff to chat.
- Full-screen welcome, login/signup preview and guest entry (authentication is not connected).
- Guest workspace, theme toggle, settings shell and draft Free / Pro pricing.
- PWA manifest and HAYPER AI app icon for install metadata.

## Environment configuration
- `.env.example` lists server-side placeholder variables only.
- Copy it to a private local `.env` file when a backend is introduced; do not commit real values.
- Do not prefix secrets with `VITE_`: Vite exposes those variables to browser code.
- The OpenAI chat route is implemented server-side. Configure both `OPENAI_API_KEY` and `OPENAI_MODEL` in the private server environment to enable live chat. Empty values keep chat unavailable. Other providers are not connected.

## Not yet connected
This is an early application foundation, not a production-ready service. OpenAI chat has a server-side integration path but requires private server credentials and has not yet been verified against a live provider. Web search, authentication, database, cloud storage, image/video/audio providers, payment gateway and the separate admin app are not connected. Do not collect real credentials or payments.

## Verification status
- Automated tests cover UI navigation, disabled credential entry, chat request lifecycle, API health status, malformed chat payloads and API rate limiting. Chat service unit tests cover missing configuration, mocked provider responses and error handling.
- GitHub Actions runs `npm test` and `npm run build` on pushes and pull requests. Check the latest run for the current branch before treating a change as verified.

## Next milestones
1. Run automated tests and production build on the latest commit; latest result must be checked in GitHub Actions.
2. Add secure backend, authentication and database.
3. Connect AI chat and web search with citations.
4. Add storage, file processing and media providers.
5. Build a separate private HAYPER AI Admin app with role-based APIs.
6. Add billing after provider and compliance setup.
7. Complete tests, security review and deployment.
