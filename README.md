# HAYPER AI

Public HAYPER AI React + Vite frontend foundation.

## Run locally
- Install Node.js 18 or later.
- Run `npm install`.
- Run `npm run dev`.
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
- No provider is selected or connected by this template. Empty variables do not enable AI, search, authentication, database, or storage.

## Not yet connected
This is a frontend foundation, not a production AI service. No AI model, web search provider, authentication, database, cloud storage, image/video/audio provider, payment gateway or admin application is connected. The chat response is a local preview only. Do not collect real credentials or payments in this stage.

## Verification status
- GitHub Actions production frontend build: passed on the previously checked branch head before this documentation-only environment-template commit.
- Automated Node.js tests cover public navigation labels, disabled credential entry, preview-only AI messaging, and the test command.
- CI now runs `npm test` before `npm run build`; check the latest workflow result for final verification.

## Next milestones
1. Run automated tests and production build on the latest commit; latest result must be checked in GitHub Actions.
2. Add secure backend, authentication and database.
3. Connect AI chat and web search with citations.
4. Add storage, file processing and media providers.
5. Build a separate private HAYPER AI Admin app with role-based APIs.
6. Add billing after provider and compliance setup.
7. Complete tests, security review and deployment.
