# Agent Guide

This is the **Agent App** constructor of the IT Kamianets AI Framework (AI ITKP): the starter
repository for an app that drives an agent over its HTTP API. Clone it under your app's name and build
from here. The agent itself runs elsewhere, usually on the user's computer; the app talks to it only
through the [`ai-api-schema`](https://github.com/IT-Kamianets/ai-api-schema) contract.

The app is built on the [ngx-default](https://github.com/IT-Kamianets/ngx-default) template and its
`@wawjs/*` packages, like the framework sites. It is an **app behind a Google sign-in**, not a
prerendered marketing site: see "Differences from the ngx-default template" below.

Status: 0.2.0, built against `ai-api-schema` 0.1. Web only for now; Capacitor (Android, iOS) and
Electron (desktop) come later.

## Quick Reference

- Stack: Angular 22, TypeScript 6, Tailwind CSS, SCSS, `@wawjs/ngx-core`, `ngx-translate`, `ngx-ui`,
  `ngx-default`, Firebase (Auth and Firestore)
- `npm start` (http://localhost:4200), `npm run build` (output in `dist/app/browser`), `npm test`
  (Vitest, node), `npm run mock-agent`
- App identity: `src/data/company/company.json` (name, description), `src/environments/environment.prod.ts`
  (`appId`, `defaultAgentUrl`, languages, Firebase web config), `src/index.html`, `src/assets/logo.png`

## Pages

| Route | Page | Guards |
|---|---|---|
| `/auth` | Sign in with Google (Firebase Auth popup). Goes back to `?next=` after sign-in. | signed out |
| `/connect` | Agent address and token, checked with `GET /v1/info`; shows the agent, model and tools. | signed in |
| `/projects` | The user's projects for the connected agent, with their sessions; new project, rename, delete, new session in a project, move a session between projects; sessions in no project are listed under "Not in a project". | signed in, connected |
| `/session/:id` | The chat: streamed replies, tool calls, approvals (Deny, Always for this session, Approve), Stop (or Esc), queued messages. | signed in, connected |
| `/profile` | Google account and sign out; theme and language; the agent connection and "forget token". | signed in |

`/` goes to `/projects`. The 0.1 addresses still work: `/sessions` redirects to `/projects`, and
`/sessions/:id` to `/session/:id`.

## Where things live

| Path | Contents |
|---|---|
| `src/app/feature/agent/` | `AgentClient` (typed HTTP and SSE client of the API), the SSE parser, schema checks (`validate.ts`), the transcript model, `AgentService` and `connectedGuard`. Framework-free and unit tested. |
| `src/app/feature/auth/` | Firebase loading (`firebase.ts`), `AuthService` (Google sign-in), `signedInGuard` and `signedOutGuard`. |
| `src/app/feature/projects/` | `ProjectsService` (Firestore, live), the `Project` type, `groupSessions` (tested). |
| `src/app/pages/` | One folder per page. |
| `src/app/layouts/topbar/` | The top bar: brand, Projects, the connected agent, language, theme, the account avatar. |
| `src/i18n/ua.json` | Ukrainian for every English source string. |
| `scripts/mock-agent.mjs` | A scripted agent for development. Never ship it or point users at it. |

## Data and security rules

- **Projects** are stored in the shared Web Art Work Firebase project at
  `agentApps/{appId}/users/{uid}/projects/{projectId}` with `name`, `agentUrl`, `sessionIds`,
  `createdAt`, `updatedAt`. The rules (in the `webart.work` repository, `firestore.rules`) let each
  Google account read and write only its own projects and check every field. A new field needs a rule
  change first.
- The agent API has no projects: a project is the app's grouping of session ids for one agent address.
  Deleting a project never deletes sessions; they show under "Not in a project".
- **The agent token never leaves the device.** It is stored in this device's `localStorage` (key
  `<appId>.connection`, wrapped in try/catch) and sent only to the agent. Never write it to Firestore
  or anywhere else.
- Build against the `ai-api-schema` contract, not against agent internals. Change the schema first,
  then `ai-core`, then this app.
- Keep privileged work out of the app: files, installation and editors run on the agent host only.
- Pairing and remote access are open security questions of the framework. The `ai-core` HTTP API
  listens on the agent's computer only by default; do not invent a pairing scheme as if it were final.
- In a browser the agent must allow the app's origin: `agent.serve({ corsOrigins: ['http://localhost:4200'] })`.

## Start an app from this starter

1. Clone under your app's name; set `name` in `package.json`.
2. Rebrand: `company.json` (name, description, `siteUrl` once deployed), `index.html` (title,
   description), `src/assets/logo.png` and `favicon.png`.
3. Set `appId` in `environment.prod.ts` to your app's id (lowercase, dashes). It keeps your app's
   projects apart from other apps in the shared Firestore. To use your own Firebase project instead,
   replace the `firebase` config and copy the `agentApps` rule.
4. Set `defaultAgentUrl` to your agent's usual address.
5. Add the screens your agent needs; keep the chat, approvals and stop flow.

## Package guidance

Read the `@wawjs` guides before changing code that uses them:

- `node_modules/@wawjs/ngx-default/ai/onboarding.md`, then `architecture.md` and `code-style.md`
- `node_modules/@wawjs/ngx-core/AI.md`, `node_modules/@wawjs/ngx-translate/AI.md`,
  `node_modules/@wawjs/ngx-ui/AI.md`

Angular conventions from the template apply: standalone components, OnPush by default (never set it),
`@Service()` for root services, signals and `computed()`, Signal Forms (`@angular/forms/signals`),
native control flow, `inject()`, Tailwind first with theme tokens from `src/styles/_theme.scss`.

UI: use `@wawjs/ngx-ui` pieces (`button[wbutton]`, `<winput>`, `<wavatar>`, `ConfirmService`) before
one-off equivalents. `wbutton` is a submit button by default: inside a form, give every other button
`[disableSubmit]="true"`. Keep WCAG AA contrast in both themes, keyboard access, 44px touch targets
and phone width.

## Differences from the ngx-default template

- **No SSR or prerender**: there is nothing public to prerender behind a sign-in, and Capacitor and
  Electron need a plain browser build. `server.ts`, `main.server.ts`, `@angular/ssr`, Express and the
  SEO generator are removed. Pages are `noindex, nofollow`.
- **Startup screen on every start** (`data-startup="always"`): it waits for Firebase to report the
  signed-in user (`provideStartupTask('auth', ...)`), so guards never flash the sign-in page.
- **Translations** follow the AI site: English source text in templates, Ukrainian bundled as an
  object map in `src/i18n/ua.json` (`provideTranslate({ translations: { ua, en: {} } })`), languages
  `ua` (default) and `en`. Every new string gets its Ukrainian text in the same change.
- **Icons**: `@wawjs/ngx-ui` uses the "Material Icons" family; `styles.scss` serves it from the bundled
  `material-symbols-outlined.woff2`, so icons work offline.
- No footer and no landing page: the app opens on the projects page.

## Deploying

Any static host works: serve `dist/app/browser` with every unknown path answered by `index.html`
(on GitHub Pages copy `index.html` to `404.html`). Add the domain to Firebase Auth authorized domains
and to the agent's `corsOrigins`.

## Next steps

- Check the app against a live `ai-core` agent with a model, signed in, end to end.
- Capacitor (Android, iOS) and Electron (desktop, served from an `app://` protocol, not `file://`).
- Render Markdown in replies; show token usage from `done` events; session titles and deletion once
  the schema has them.
- Pairing (how an app gets the token) once the framework answers the security questions.

## Writing and commits

- Never use the em dash in any text: code, comments, docs or commit messages.
- Commit messages carry no Co-Authored-By or other AI attribution.
