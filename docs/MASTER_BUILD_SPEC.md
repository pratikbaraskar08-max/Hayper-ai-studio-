# HAYPER AI — Master Build Specification

This document is the implementation brief for the public HAYPER AI application. It is a product and engineering specification, not a claim that any external service is already connected.

## 1. Product goal

Build HAYPER AI as a polished, secure, mobile-first AI workspace with capabilities comparable in user experience to a modern AI assistant: conversation, reasoning support, coding help, web research, file/document workflows, image/video/voice creation, projects, and user-controlled memory.

Do not claim 100% parity with ChatGPT or access to OpenAI's private model weights, source code, training data, or internal infrastructure. HAYPER AI must use legitimately licensed/available model APIs and its own implementation.

Public product name: **HAYPER AI**.
Separate future administrator product: **Hayper AI Admin**. Do not include the admin application in this public-app repository/PR.

## 2. Non-negotiable safety and delivery rules

- Work only on branch `build/hayper-ai-foundation` for PR #1.
- Never commit to `main`, merge/close the draft PR, or create the Admin app here.
- Never add API keys, OAuth secrets, passwords, tokens, private data, or real customer records to Git.
- All provider secrets must remain server-side. Never use `VITE_*` for secrets.
- Never pretend a demo response, queued job, generated asset, search result, login, payment, or saved record is real when no provider/backend is configured.
- Do not enable real payments or Razorpay without a separate explicit approval and configured merchant account.
- Do not invent credentials or silently select paid services. Document any provider, account, region, pricing, or consent dependency.
- Preserve the existing working frontend and make small, reviewable commits.
- Do not stop after writing a plan. Implement and test independent work.

## 3. Product experience and modules

### Account entry
- Welcome/login-first experience.
- Google OAuth, email sign-up, email login, logout, password reset, and guest mode when a real authentication provider is configured.
- Until configured, show clearly labelled preview/unavailable states and do not accept or transmit passwords.
- Protect account routes and distinguish guest from authenticated sessions.

### Main workspace
- Premium purple/white HAYPER AI identity with purple robot mark.
- Responsive sidebar/navigation, mobile navigation, theme preference, accessible keyboard controls, clear focus states, loading/error/empty states.
- Dashboard with new chat, recent projects, suggested tasks, and honest service status.

### AI Chat
- Real server-mediated model calls, not hardcoded sample answers.
- Streaming responses where supported; stop/cancel generation; regenerate; edit/resubmit; copy; thumbs feedback; code block formatting; markdown; conversation titles.
- Support multi-turn context with bounded history/token budgets and safe truncation.
- Model/provider selection only from configured server-side allowlist.
- Handle rate limits, timeouts, provider errors, and unavailable credentials gracefully.
- Never expose system prompts, API keys, internal error secrets, or other users' conversations.
- Explain that model output can be wrong and provide appropriate uncertainty.

### Web Search and Deep Research
- Search provider adapter behind server routes.
- Display source title, domain, link, publication date when available, and snippets; clearly distinguish source material from model synthesis.
- Research workflow: question → subquestions → source gathering → evidence notes → synthesis → citations.
- Do not fabricate citations or claim browsing when search is not configured.

### Code Studio
- Code drafting, explanation, debugging, and test generation through the configured AI model.
- Syntax-highlighted code, copy, language selection, and clear safety boundaries.
- Do not run arbitrary user code on the web server. If execution is added later, use an isolated sandbox with strict CPU/memory/time/network limits.

### Image Studio
- Provider adapter for image generation/editing.
- Prompt form, aspect ratio/options only when supported by provider, job state, error handling, and result gallery.
- Never show a fake generated image as a real provider result.

### Video Motion Studio
- Provider adapter for text-to-video and image-to-video, plus editing/VFX planning.
- Job lifecycle: submitted, queued, processing, completed, failed, cancelled.
- Show actual provider job status only; do not fake completion.
- Validate file type/size and use private storage.

### Voice Studio
- Multilingual speech generation including Hindi/Hinglish when the chosen provider supports it.
- Voice style/emotion options only when supported by provider.
- Voice cloning requires explicit informed consent, rights verification, secure handling, revocation/deletion, and abuse prevention. Do not enable cloning without a compliant provider workflow.

### Document Studio and My Files
- Private file upload/storage, supported-type validation, size limits, malware scanning where available, access control, and deletion.
- Document text extraction, summarization, translation, conversion, and Q&A only for files the current user can access.
- Never expose another user's file by guessed IDs or public URLs.
- Clearly show processing failures and unsupported file types.

### AI Agents
- Agent definitions with goal, steps, tools allowlist, limits, run state, and user-visible activity log.
- Human confirmation before consequential external actions.
- No unrestricted shell, browser, filesystem, or network access.
- Do not claim an agent ran an action unless the tool actually returned success.

### Projects, Chat History, Memory
- Persist only after authentication and database are configured.
- Users can view, rename, archive, export, and delete their own chats/projects/files.
- Memory must be user-controlled, explain what is saved, allow review/edit/clear, and never infer sensitive traits.
- Enforce tenant/user ownership on every backend read/write.

### Settings, Connections, Plans
- Settings for profile, appearance, language, privacy, memory, connected services, notifications.
- Show service connection status honestly.
- Free/Pro prices ₹399/month and ₹1,299/year may appear only as draft/unlaunched proposals; billing remains disabled until explicitly approved and implemented.
- No payment form or collection in this phase.

## 4. Technical architecture target

Inspect the current repository first. It currently has a React + Vite frontend foundation. Propose and implement the smallest maintainable server architecture compatible with the repository (for example, a Node server/API layer or a supported serverless deployment target). Do not add a large framework without need.

Separate layers:
1. React UI and reusable components.
2. Client API service functions.
3. Server routes/controllers with request validation.
4. Provider adapters (OpenAI first for ChatGPT-style text chat; keep provider abstraction so Gemini or another provider can be added later).
5. Persistence adapters for database and private object storage.
6. Authentication and authorization middleware.
7. Rate limiting, logging with secret redaction, and error normalization.

Suggested server-only environment variable names (add only those actually used):
- `OPENAI_API_KEY=`
- `OPENAI_MODEL=`
- `AUTH_SECRET=`
- `DATABASE_URL=`
- `WEB_SEARCH_API_KEY=`
- `IMAGE_PROVIDER_API_KEY=`
- `VIDEO_PROVIDER_API_KEY=`
- `VOICE_PROVIDER_API_KEY=`
- private storage credentials as required by the selected storage service.

Keep all values empty in `.env.example`. Do not include actual secrets. Do not expose server variables to client bundles. If the chosen host requires a different configuration, document it.

### OpenAI integration
- Use the official supported OpenAI API/SDK and current documented request format, installed as a server dependency.
- API key is supplied only through server environment configuration.
- Create a server endpoint such as `POST /api/chat` with schema validation, authentication/guest policy, bounded message sizes/history, timeouts, rate limits, and normalized errors.
- Add streaming only if it can be implemented reliably with the selected SDK and frontend transport.
- Keep model name configurable by server environment; do not hardcode a model that may be retired.
- Never put API key in React code, browser storage, HTML, logs, test fixtures, screenshots, or commits.
- If key is missing, return a clear service-unavailable response and show setup instructions, not a fake AI answer.
- Add tests with mocked provider responses; tests must not require a real key or incur API charges.

## 5. Data and security requirements

- Define minimal schemas for users, conversations, messages, projects, files, memory entries, provider settings, and generation jobs only when a real persistence layer is selected.
- Enforce authentication, authorization, ownership checks, and input validation on every route.
- Use secure session/cookie practices appropriate to the selected auth provider.
- Add rate limits and request-size limits.
- Sanitize rendered user/model content and avoid unsafe HTML injection.
- Avoid storing sensitive content in logs.
- Add deletion/export pathways where persistent user data is introduced.
- Document retention and privacy behavior; do not promise protections that are not implemented.

## 6. Testing and quality gates

For each stage:
- Add unit tests for provider adapters, validation, auth guards, and error mapping using mocks.
- Add frontend tests for chat states, module navigation, disabled/unavailable states, accessibility labels, and keyboard behavior.
- Test missing API key, invalid input, provider timeout, provider 429, provider 5xx, unauthorized access, and cross-user access denial.
- Run `npm install`, `npm test`, and `npm run build`; if scripts differ, document exact equivalents.
- Fix all failures that can be fixed without external credentials.
- Do not claim tests passed unless the command actually ran and succeeded.
- Add CI for tests and build on feature branch/PR.
- Update README with setup, architecture, environment configuration, commands, completed/pending/blocked matrix, and exact verification results.

## 7. Suggested implementation order

1. Inspect repo, current branch, scripts, app structure, and tests.
2. Improve the frontend foundation and API client boundaries.
3. Implement the secure server skeleton and health/status endpoint.
4. Implement OpenAI-backed chat endpoint with missing-key behavior and mocked tests.
5. Connect the chat UI to the endpoint, including loading/error/cancel/stream states where supported.
6. Add authentication and database only after choosing a concrete supported provider and documenting setup.
7. Add search and citations.
8. Add private file/document workflows.
9. Add image, video, and voice provider adapters and job lifecycle UI.
10. Add agent execution with strict tool allowlists and human approval.
11. Add projects/history/memory persistence and user controls.
12. Complete security/accessibility/responsive tests and deployment documentation.

## 8. Definition of done

A module is complete only when:
- Its UI works on desktop and mobile.
- Its backend/provider is genuinely connected and configured.
- Loading, success, failure, timeout, and unavailable states work.
- User access and data ownership are enforced.
- Automated tests cover its important behavior.
- README accurately describes setup and limitations.
- There is evidence from actual test/build output.

Mark every feature as one of: **implemented and verified**, **implemented but unverified**, **preview only**, **blocked by provider/account/secret**, or **not started**.

The first immediate milestone is a real, secure OpenAI-powered text chat integration with mocked tests and honest missing-key behavior. Do not claim full ChatGPT parity; build a trustworthy, extensible HAYPER AI product step by step.
