# Agent Guide: ai-constructor-app

This is the **Agent App** constructor of the IT Kamianets AI Framework (AI ITKP): the starter repository
for apps that drive an agent over its HTTP API. One Angular project ships to the web, to Android and iOS
with Capacitor, and to Windows, macOS and Linux with Electron. The agent itself runs elsewhere, usually
on the user's computer.

- Constructor page: https://ai.itkamianets.com/constructors/app
- Architecture (apps and the HTTP API): https://ai.itkamianets.com/docs/architecture
- Security: https://ai.itkamianets.com/docs/security
- The contract: https://ai.itkamianets.com/packages/ai-api-schema

Status: 0.1.0, first working starter, built against `ai-api-schema` 0.1. Connect, sessions and a
streaming chat with tool calls, approvals, stop and errors work; Android is added with Capacitor, iOS is
configured, Electron opens the built app. Checked against `scripts/mock-agent.mjs`, not yet against a
live `ai-core` agent with a model.

## Layout

| Path | Contents |
|---|---|
| `src/app/core/sse.ts` | `SseParser`, `readSse`: reads `data:` lines from a fetch body stream. |
| `src/app/core/validate.ts` | `checkEvent`, `checkResponse`, `checkSchemaVersion`: cheap checks read from the schema. |
| `src/app/core/agent-client.ts` | `AgentClient` (typed methods for every endpoint), `AgentApiError`, `normalizeUrl`. Pure TS, injectable fetch. |
| `src/app/core/transcript.ts` | Pure functions that turn saved messages and streamed events into chat items. |
| `src/app/core/agent.service.ts` | `AgentService` (`@Service`): the saved connection (localStorage), agent info, the client. |
| `src/app/connect/` | Connect screen (Signal Forms) and the connected agent's details. |
| `src/app/sessions/` | Sessions list and New session. |
| `src/app/chat/` | Chat: streaming, tool calls, approval card, stop, queued message. |
| `src/app/ui/icon.ts` | Feather icons, inlined as constant SVG markup. |
| `src/styles.css` | Tokens (Slate design system of Better Design, light and dark) and `ds-*` components. |
| `android/` | Capacitor Android project (cleartext http allowed for local agents). |
| `capacitor.config.ts` | App id, name, `webDir` = `dist/ai-constructor-app/browser`. |
| `electron/main.cjs` | Desktop shell: `loadFile`, `contextIsolation` on, `nodeIntegration` off, sandbox on. |
| `scripts/mock-agent.mjs` | Development-only mock agent (node:http) with a scripted turn. |
| `.claude/launch.json` | Dev server and mock agent entries for the preview tools. |
| `.github/workflows/ci.yml` | Install (no Electron binary), build and test on push to `master` and on pull requests. |

## How the client follows ai-api-schema

- Types come from the package (`github:IT-Kamianets/ai-api-schema`, not on npm): `AgentInfo`, `Session`,
  `SessionList`, `Event`, `Approval` and the request bodies. Never redefine them in the app.
- Every JSON response passes `checkResponse` (object with a compatible `schemaVersion`). The connect
  screen refuses an agent when `isCompatible(info.schemaVersion)` is false.
- Every streamed event passes `checkEvent`: a `type` the schema defines, a compatible `schemaVersion`,
  the fields the schema requires for that type (read from `schemas['event.json'].$defs`) and an integer
  `seq`. A full Ajv validation is left out to keep the bundle small; add it in the client if needed.
- The message stream is read from the fetch body (EventSource cannot POST or send headers). The client
  stops after `done`. Leaving the chat screen aborts the fetch, which makes `ai-core` stop the turn.
- Errors: HTTP errors become `AgentApiError` with the `ErrorResponse` code; 401 asks for the token again;
  a network failure says to check that the agent runs and allows the app's origin.
- The agent runs one turn per session (`409 busy`), so a message written during a turn is queued in the
  app and sent when the turn ends; after Stop it goes back to the composer.

## Stack and commands

- Angular 22 (created with Angular CLI 22.3 `ng new`), standalone components, signals, zoneless,
  OnPush by default, Signal Forms, native control flow, hash routing (works from `file://`), no SSR.
- `npm start`, `npm run build`, `npm test` (Vitest in jsdom through `ng test`, no browser download).
- `npm run mock-agent`, `npm run cap:sync`, `npm run android`, `npm run ios`, `npm run electron`.
- Install with `ELECTRON_SKIP_BINARY_DOWNLOAD=1` when Electron is not needed (CI does).

## Rules

- Build against the `ai-api-schema` contract, not against agent internals. Change the schema first,
  then `ai-core`, then this app.
- Keep privileged work out of the app: files, installation and editors run on the agent host only.
- Never store or forward agent-host secrets. The only stored value is the app token, in this device's
  localStorage, wrapped in try/catch.
- Pairing and remote access are open security questions in the framework. The `ai-core` HTTP API listens
  on the agent's computer only by default; do not invent a pairing scheme as if it were final.
- UI: use the tokens and `ds-*` classes in `src/styles.css`, keep WCAG AA contrast in both themes,
  keyboard access, 44px touch targets on touch screens, and phone width.
- `scripts/mock-agent.mjs` is a development aid; never ship it or point users at it.

## Next steps

- Check the app against a live `ai-core` agent with a model, on every platform.
- Electron: serve the app from a custom `app://` protocol instead of `file://`, so the agent does not
  need the `null` origin; add packaging (electron-builder) and icons.
- iOS: run `npx cap add ios` on macOS and commit the project.
- Render Markdown in replies; show token usage from `done` events; session titles and deletion once the
  schema has them.
- Align with the `@wawjs/ngx-default` template used by the framework sites, if it adds shared pieces.
- Pairing (how an app gets the token) once the framework answers the security questions.

## Writing and commits

- Never use the em dash in any text: code, comments, docs or commit messages.
- Commit messages carry no Co-Authored-By or other AI attribution.
