# Agent Guide

This is the **Agent App** constructor of the IT Kamianets AI Framework (AI ITKP): the starter
repository for an app that drives an agent over its HTTP API. Clone it under your app's name and build
from here. The agent runs elsewhere (the user's computer or a server); the app talks to it only through
the [`ai-api-schema`](https://github.com/IT-Kamianets/ai-api-schema) contract.

**The principle: all logic lives in the agent; the app only uses it through the agent API.** Projects,
sessions, tools and approvals belong to the agent. The app shows them with the shared components of
[`@wawjs/ai-ngx`](https://github.com/IT-Kamianets/ai-ngx) on
[`@wawjs/ai-client`](https://github.com/IT-Kamianets/ai-client) and keeps only what is the user's:
the Google account, settings and saved agent addresses.

Kind of project (App ITKP rules, `frameworks/app/AGENTS.md`): an **app** with **prerendered public
pages**. Built on the full [ngx-default](https://github.com/IT-Kamianets/ngx-default) template: the
landing, sign-in and not-found pages are prerendered with their SEO tags; every page behind the sign-in
renders in the browser only (`RenderMode.Client`, served from `index.csr.html`) and is `noindex`.

Status: 0.3.0, for `ai-api-schema` 0.2 (`@wawjs/ai-ngx` 0.1, `@wawjs/ai-client` 0.1). Web only for
now; Capacitor (Android, iOS) and Electron (desktop) come later.

## Quick Reference

- Stack: Angular 22, TypeScript 6, Angular SSR (prerender), Tailwind CSS, SCSS, `@wawjs/ngx-core`,
  `ngx-translate`, `ngx-ui`, `ngx-default`, `@wawjs/ai-ngx`, `@wawjs/ai-client`, Firebase (Auth and
  Firestore)
- `npm start` (http://localhost:4200), `npm run build` (prerender plus `tools/seo/generate-static-seo.mjs`:
  output in `dist/app/browser` with `sitemap.xml` and `robots.txt`), `npm test` (Vitest, node),
  `npm run dev-agent` (a scripted agent for development)
- On Windows build from a `C:\...` path, like the other Angular repos.
- App identity: `src/data/company/company.json` (name, SEO title and description, `siteUrl`, social image,
  JSON-LD), `CNAME`, `src/index.html` (seed tags), `src/environments/environment.prod.ts` (`appId`,
  `defaultAgentUrl`, languages, Firebase web config), `src/assets/logo.png`, `favicon.png`,
  `images/social.png` (1200 x 630)

## Pages

| Route | Page | Render | Guards |
|---|---|---|---|
| `/` | Landing: what the app does, how it works, Get started. | prerendered, indexed | none |
| `/auth` | Sign in with Google (Firebase Auth popup). Goes back to `?next=` after sign-in. | prerendered, `noindex` | signed out |
| `/connect` | `<ai-connect>` (address and token, then the agent card) plus the account's saved agent addresses: connect with this device's token or paste one, remove. | browser | signed in |
| `/projects` | `<ai-projects>`: the agent's projects and sessions (create, rename, delete, new session, move). | browser | signed in, connected |
| `/session/:id` | `<ai-chat>`: streamed replies, tool calls, approvals, Stop. | browser | signed in, connected |
| `/profile` | Google account and sign out; theme and language (synced to the account); this device's agent connection and "forget token". | browser | signed in |
| `/404`, `**` | Not found. | prerendered, `noindex` | none |

## Where things live

| Path | Contents |
|---|---|
| `src/app/feature/auth/` | Firebase loading (`firebase.ts`), `AuthService` (Google sign-in; nothing during prerender), `signedInGuard`, `signedOutGuard`. |
| `src/app/feature/settings/` | Theme and language per account: `settings.api.ts` (Firestore), `SettingsService` (applies the account's values, saves changes), `settings.utils.ts` (tested). |
| `src/app/feature/saved-agents/` | Agent addresses per account: `saved-agents.api.ts` (Firestore), `SavedAgentsService`, `saved-agents.utils.ts` (ids, normalizing, tested). |
| `src/app/feature/company/` | The company profile from `company.json` and the head tags and JSON-LD it writes (template code). |
| `src/app/temporary/` | Workarounds for package bugs, each with a note; remove when the package is fixed. |
| `src/app/shared/translate/` | The `tr` pipe: translates during prerender too (see Translations). |
| `src/app/pages/`, `src/app/layouts/` | One folder per page; the top bar and the footer of the public pages. |
| `src/app/app.routes.server.ts` | Which routes are prerendered and which render in the browser. |
| `src/server.ts`, `src/main.server.ts` | The template's SSR entry (prerender at build; `node dist/app/server/server.mjs` serves it). |
| `tools/seo/generate-static-seo.mjs` | Writes `sitemap.xml` (every prerendered page without `noindex`) and `robots.txt`. |
| `scripts/dev-agent.mjs` | A real `@wawjs/ai-core` agent with a scripted model, for development only. |

## Data and security rules

- Firestore (the shared Web Art Work project, rules in the `webart.work` repository, `firestore.rules`):
  - `agentApps/{appId}/users/{uid}`: `theme` (`light` or `dark`), `language`, `updatedAt`.
  - `agentApps/{appId}/users/{uid}/agents/{agentId}`: `url`, `name`, `updatedAt`; `agentId` is a hash of
    the address (`savedAgentId`), so one address has one entry.
  - Each Google account reads and writes only its own documents; the rules allow only these fields. A
    new field needs a rule change first. The old `projects` rule stays for apps before 0.3.
- **Projects and sessions belong to the agent** (`/v1/projects`, `/v1/sessions`). The app never stores
  them.
- **The agent token never leaves the device.** `AiAgentStore` keeps the one connection (address and
  token) in this device's `localStorage` (key `<appId>.connection`) and sends the token only to the
  agent. Saved addresses in Firestore never carry a token; on another device the user pastes it once.
- Build against the `ai-api-schema` contract through `@wawjs/ai-client` and `@wawjs/ai-ngx`, not against
  agent internals. A missing feature goes into the agent or the packages first, then here.
- Prerendered pages never touch Firebase, storage or the agent: `AuthService`, `SettingsService` and
  `SavedAgentsService` do nothing outside the browser.
- In a browser the agent must allow the app's origin (`--cors` on the CLI starter, or
  `agent.serve({ corsOrigins: [...] })`).

## Translations

English source text is the key; Ukrainian (default) is bundled in `src/i18n/ua.json` and merged with
`AI_NGX_UA` (the components' strings); `en.json` is empty. Both files are also served from `/i18n/`.
The `translate` directive of `@wawjs/ngx-translate` works in the browser only, so prerendered pages
(landing, auth, not found, top bar, footer) use the `tr` pipe (`{{ 'Text' | tr }}`) and are prerendered
in Ukrainian. SEO text (route titles in `app.routes.ts`, `company.json`, `index.html`) is written in
Ukrainian directly. `src/i18n/i18n.spec.ts` checks that every string has Ukrainian and that no file uses
the em dash.

## Startup screen

`index.html` covers a page with the startup screen when it was not prerendered (the app pages: the
prerender marks `<html data-prerendered>`), or when the saved language differs from the prerendered one.
It stays until Firebase reports the user (`provideStartupTask('auth')`) and the account's settings are
applied (`provideStartupTask('settings')`, at most 3 s), so guards never flash the sign-in page.

## Start an app from this starter

1. Clone under your app's name; set `name` in `package.json`.
2. Rebrand: `company.json` (name, title, description, `siteUrl`), `CNAME`, `index.html` seed tags,
   `src/assets/logo.png`, `favicon.png`, `images/social.png`, the landing text and its translations.
3. Set `appId` in `environment.prod.ts` (lowercase, dashes): it keeps your app's settings and addresses
   apart from other apps in the shared Firestore and names the device's saved connection. To use your
   own Firebase project, replace the `firebase` config and copy the `agentApps` rules.
4. Set `defaultAgentUrl` and the start hint on the connect page (`my-agent --serve`).
5. Add the screens your agent needs; keep the chat, approvals and stop flow from `@wawjs/ai-ngx`.

## Developing against an agent

`npm run dev-agent` starts `scripts/dev-agent.mjs` on `http://127.0.0.1:53011` with the token
`dev-token`, allowed from `http://localhost:4200` (`DEV_AGENT_PORT`, `DEV_AGENT_TOKEN`, `DEV_AGENT_CORS`
change them). It is `@wawjs/ai-core` with two demo tools and a scripted model, so projects, sessions,
streaming and approvals behave like a real agent; data lives in memory. A message with "note" asks for
approval to write; "fail" makes the tool fail. For a real model use an agent built from
`ai-constructor-cli` (`my-agent --serve`, Ollama or Claude).

## Package guidance

Read the `@wawjs` guides before changing code that uses them:

- `node_modules/@wawjs/ngx-default/ai/onboarding.md`, then `architecture.md`, `code-style.md`, `seo.md`
- `node_modules/@wawjs/ngx-core/AI.md`, `node_modules/@wawjs/ngx-translate/AI.md`,
  `node_modules/@wawjs/ngx-ui/AI.md`, `node_modules/@wawjs/ai-ngx/README.md`

Angular conventions from the template apply: standalone components, OnPush by default (never set it),
`@Service()` for root services, signals and `computed()`, Signal Forms, native control flow,
`inject()`, Tailwind first with theme tokens from `src/styles/_theme.scss`. Use `@wawjs/ngx-ui` pieces
(`button[wbutton]`, `<winput>`, `<wavatar>`); inside a form give every non-submit `wbutton`
`[disableSubmit]="true"`. Keep WCAG AA contrast in both themes, keyboard access, 44 px touch targets, and
check 375 px width (no horizontal scroll) and desktop.

## Known package gaps (worked around here)

- `aiConnectedGuard` (ai-ngx 0.1.0) calls `inject(Router)` after an `await` and fails with NG0203 when
  there is no live connection; `src/app/temporary/ai-connected.guard.ts` is a fixed copy.
- `<ai-connect>` fills its form once and has no input for the address; the connect page re-creates it
  when the connection changes and asks for a saved address's token in its own small form.
- The `translate` directive of `@wawjs/ngx-translate` does nothing during prerender; the `tr` pipe is used
  on prerendered pages.

## Deploying

`.github/workflows/deploy.yml` builds on every push to `master` and publishes `dist/app/browser` to the
`gh-pages` branch once `CNAME` holds a real domain (it skips the `example.com` placeholder). It copies
`index.csr.html` to `404.html`, so deep links to the app pages work on GitHub Pages. Any static host
works the same way: prerendered pages as files, everything else answered by `index.csr.html`. Add the
domain to Firebase Auth authorized domains and to the agent's CORS origins. CI (`ci.yml`) builds and
tests every push.

## Writing and commits

- Never use the em dash in any text: code, comments, docs, translations or commit messages.
- Conventional commit messages; no Co-Authored-By or other AI attribution.
