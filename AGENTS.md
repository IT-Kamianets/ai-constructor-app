# Agent Guide

This is the **Agent App** constructor of the IT Kamianets AI Framework (AI ITKP): the starter
repository for an app that drives agents over their HTTP API. Clone it under your app's name and build
from here. The app talks to agents only through the
[`ai-api-schema`](https://github.com/IT-Kamianets/ai-api-schema) contract. In the desktop app (Electron)
it is also the agents' host: [`@wawjs/ai-host`](https://github.com/IT-Kamianets/ai-host) installs agent
CLIs from npm and runs them on this computer, and installs Ollama and its models. Served by a server host
(`ai-host` `setup.sh` on Ubuntu), the web app manages the server the same way and connects the site's
domain with its HTTPS certificate. (The Agent Server
constructor is retired; this replaces it.)

**The principle: all logic lives in the agent; the app only uses it through the agent API.** Projects,
sessions, tools and approvals belong to the agent. The app shows them with the shared components of
[`@wawjs/ai-ngx`](https://github.com/IT-Kamianets/ai-ngx) on
[`@wawjs/ai-client`](https://github.com/IT-Kamianets/ai-client) and keeps only what is the user's:
the Google account, settings and saved agent addresses.

Kind of project (App ITKP rules, `frameworks/app/AGENTS.md`): an **app** with **prerendered public
pages**. Built on the full [ngx-default](https://github.com/IT-Kamianets/ngx-default) template: the
landing, sign-in and not-found pages are prerendered with their SEO tags; every page behind the sign-in
renders in the browser only (`RenderMode.Client`, served from `index.csr.html`) and is `noindex`.

Status: 0.5.0, for `ai-api-schema` 0.2 (`@wawjs/ai-ngx` 0.1.2, `@wawjs/ai-client` 0.1.1,
`@wawjs/ai-host` 0.2.0). Web and desktop (Electron, `electron/`); Capacitor Android and iOS come later.
0.5.0: the web app on a server host (`/computer` as This server: host key sign-in, agents, the domain
and its certificate). 0.4.0: the agent and the model of new sessions are chosen in settings, and the
desktop app hosts agents and local models (`/computer`).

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
| `/connect` | In the desktop app, the agents running on this computer first (Use, no token to paste); `<ai-connect>` (address and token, then the agent card) plus the account's saved agent addresses: connect with this device's token or paste one, remove. | browser | signed in |
| `/desktop-auth` | Opened in the system browser by the desktop app: Google sign-in, then the tokens go back to the app's server on `127.0.0.1`. | browser, `noindex` | none |
| `/projects` | `<ai-projects>`: the agent's projects and sessions (create, rename, delete, new session, move); new sessions run on the model chosen in settings. | browser | signed in, connected |
| `/session/:id` | `<ai-chat>`: streamed replies, tool calls, approvals, Stop. | browser | signed in, connected |
| `/computer` | The agent host (`HostService.available()`): agents (install from the catalog or npm, start, stop, update, remove, provider, Ollama address, API keys, autostart, log). Desktop app: this computer, plus Ollama (install, start, downloaded and recommended models, downloads with progress). Server host: This server, signed in with the host key, plus the Domain section (connect, change or remove the domain; the server checks it and gets the certificate). The top bar links it when the host is available. | browser | signed in, or on a server host |
| `/profile` | Google account and sign out; theme and language (synced to the account); the agent to work with (agents this desktop app runs, or the current connection) and the model for new sessions (from the agent's `GET /v1/models`); "forget token". | browser | signed in |
| `/404`, `**` | Not found. | prerendered, `noindex` | none |

## Where things live

| Path | Contents |
|---|---|
| `src/app/feature/auth/` | Firebase loading (`firebase.ts`), `AuthService` (Google sign-in; nothing during prerender), `signedInGuard` (Google, or the host key on a server host), `hostPageGuard`, `signedOutGuard`, `desktop-google-auth.ts` (sign-in for the desktop app). |
| `src/app/feature/host/` | `HostService`: `@wawjs/ai-host` for the pages (agents, catalog, Ollama, domain, downloads, busy and error signals): the `AiHost` plugin in the desktop app, `HostServerClient` on a server host (`detectServerHost()` at start, the key in `localStorage` `<appId>.hostKey`); `available()` is false in a plain browser. |
| `src/app/feature/choice/` | `ChoiceService`: the agents to switch to, the agent's models and the chosen model (per agent address, this device); `choice.utils.ts` (tested). |
| `electron/` | The desktop app on `@capawesome/capacitor-electron`: `main.ts` (window, Google sign-in in the system browser, auto-update), `capacitor.electron.config.ts` (window, CSP with `127.0.0.1`), `electron-builder.config.js` (installers, GitHub Releases). `capacitor sync` finds the `AiHost` plugin in the app's dependencies. |
| `src/app/feature/settings/` | Theme and language per account: `settings.api.ts` (Firestore), `SettingsService` (applies the account's values, saves changes), `settings.utils.ts` (tested). |
| `src/app/feature/saved-agents/` | Agent addresses per account: `saved-agents.api.ts` (Firestore), `SavedAgentsService`, `saved-agents.utils.ts` (ids, normalizing, tested). |
| `src/app/feature/company/` | The company profile from `company.json` and the head tags and JSON-LD it writes (template code). |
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
- **The chosen model** is kept per agent address in this device's `localStorage` (`<appId>.models`); new
  sessions send it as `model`. The list comes from the agent, never from the app.
- **Agents on this computer** (desktop app) are installed under the app's user data folder (`ai-host`),
  listen on `127.0.0.1` only and allow the app's origin (`capacitor-electron://localhost`). Their tokens
  and API keys stay on this computer; the app gets tokens to connect and never reads keys back.
- **The agent token never leaves the device.** `AiAgentStore` keeps the one connection (address and
  token) in this device's `localStorage` (key `<appId>.connection`) and sends the token only to the
  agent. Saved addresses in Firestore never carry a token; on another device the user pastes it once.
- Build against the `ai-api-schema` contract through `@wawjs/ai-client` and `@wawjs/ai-ngx`, not against
  agent internals. A missing feature goes into the agent or the packages first, then here.
- Prerendered pages never touch Firebase, storage or the agent: `AuthService`, `SettingsService` and
  `SavedAgentsService` do nothing outside the browser.
- **On a server host** the site is served by nginx with `ai-host serve`: agents answer at `/agents/<name>` on the
  same origin (no CORS), and the host key signs in, because Google sign-in needs a domain Firebase knows.
  The key is kept in this browser's `localStorage`. Over the plain-HTTP IP it travels unencrypted: test
  only, then connect a domain.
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

## Desktop app

- `npm run electron:install` once (Electron and electron-builder in `electron/`), then
  `npm run electron:dev` (the dev server in Electron with live reload) or `npm run electron:run`.
- `npm run electron:pack` (or `:win`, `:mac`, `:linux`) builds installers in `electron/dist`;
  `.github/workflows/electron-release.yml` builds them on a `v*` tag matching `electron/package.json` and
  publishes a GitHub release that installed apps update from.
- Rebrand: `capacitor.config.ts` (`appId`, `appName`), `electron/electron-builder.config.js` (`appId`,
  `productName`, `artifactName`, `publish`), `electron/package.json`, `electron/assets/icon.png` (1024 x
  1024) and `splash.html`.
- Installing agents needs npm from Node.js 24 on the computer; the page says so when it is missing.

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

- `<ai-connect>` fills its form once and has no input for the address; the connect page re-creates it
  when the connection changes and asks for a saved address's token in its own small form.
- The `translate` directive of `@wawjs/ngx-translate` does nothing during prerender; the `tr` pipe is used
  on prerendered pages.

## Deploying

On your own server: `curl -fsSL https://raw.githubusercontent.com/IT-Kamianets/ai-host/master/server/setup.sh | sudo bash -s -- --app <owner>/<repo>`
serves this app from its `gh-pages` branch on the server IP; then `/computer` installs agents and connects
the domain. See the ai-host README (Server).


`.github/workflows/deploy.yml` builds on every push to `master` and publishes `dist/app/browser` to the
`gh-pages` branch once `CNAME` holds a real domain (it skips the `example.com` placeholder). It copies
`index.csr.html` to `404.html`, so deep links to the app pages work on GitHub Pages. Any static host
works the same way: prerendered pages as files, everything else answered by `index.csr.html`. Add the
domain to Firebase Auth authorized domains and to the agent's CORS origins. CI (`ci.yml`) builds and
tests every push.

## Writing and commits

- Never use the em dash in any text: code, comments, docs, translations or commit messages.
- Conventional commit messages; no Co-Authored-By or other AI attribution.
