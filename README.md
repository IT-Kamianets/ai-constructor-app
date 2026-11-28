# ai-constructor-app

The **Agent App** starter of the [IT Kamianets AI Framework](https://ai.itkamianets.com) (AI ITKP):
start here to build a web, phone and desktop app that drives an agent over its HTTP API.

> Status: **0.1.0, first working starter**. Connect, sessions and a streaming chat with tool calls and
> approvals work against the [`ai-api-schema`](https://github.com/IT-Kamianets/ai-api-schema) 0.1
> contract. Android is set up with Capacitor, iOS is configured, the desktop shell runs on Electron.
> Pairing and remote access are still open security questions of the framework. See [AGENTS.md](AGENTS.md).

One Angular 22 project ships to the web, to Android and iOS with Capacitor, and to Windows, macOS and
Linux with Electron. The agent runs elsewhere, usually on the user's computer, and the app talks to it
only through the contract in `ai-api-schema`.

## What the app does

- **Connect**: enter the agent address and the token it printed. The app calls `GET /v1/info`, shows the
  agent, its model and its tools, and refuses an agent whose `schemaVersion` it does not speak. The
  connection is remembered on this device.
- **Sessions**: the saved sessions of the agent, newest first, and **New session**.
- **Chat**: send a message and watch the turn stream in: reply text, tool calls with a compact input,
  tool results (failures highlighted), errors, and an approval card for tools that change something,
  with **Deny**, **Always for this session** and **Approve**. **Stop** (or Esc) cancels the turn and
  keeps what already arrived. A message written while a turn runs waits and sends when the turn ends.

## Start a new app from the starter

```bash
git clone https://github.com/IT-Kamianets/ai-constructor-app my-agent-app
cd my-agent-app
rm -rf .git && git init
npm install
npm start            # http://localhost:4200
```

`npm install` also downloads the Electron binary (about 100 MB). Set `ELECTRON_SKIP_BINARY_DOWNLOAD=1`
when you only build the web or phone app; CI does that.

Then change the app id and name in `capacitor.config.ts`, the title in `src/index.html` and the brand
in `src/app/app.ts`.

## Connect to an agent

An agent built on [`ai-core`](https://github.com/IT-Kamianets/ai-core) serves the API with
`agent.serve()`. A browser only lets the app call it when the agent allows the app's origin:

```ts
const server = await agent.serve({
  port: 53011,
  corsOrigins: [
    'http://localhost:4200', // npm start
    'https://localhost', // the Android app (Capacitor)
    'capacitor://localhost', // the iOS app (Capacitor)
    'null', // the Electron app, see Desktop below
  ],
});
console.log(server.url, server.token);
```

Paste `server.url` and `server.token` into the connect screen. The agent listens on this computer only
by default. Reaching it from a phone needs `host` and `allowRemote: true` on the agent side; pairing and
remote access are open security questions of the framework, so treat that as a development setup.

No agent at hand? `npm run mock-agent` starts a scripted mock on `http://127.0.0.1:53011` with the token
`dev-token`, allowed from `http://localhost:4200`. It streams a turn with a tool call and an approval
request; a message containing "fail" makes the tool fail. It is a development aid only.

## Scripts per platform

| Platform | Command | Notes |
|---|---|---|
| Web (dev) | `npm start` | Dev server on http://localhost:4200. |
| Web (build) | `npm run build` | Output in `dist/ai-constructor-app/browser`. |
| Tests | `npm test` | Vitest in jsdom, no browser needed. |
| Mock agent | `npm run mock-agent` | Scripted agent for development. |
| Android | `npm run android` | Builds, syncs with `cap sync` and opens Android Studio. |
| iOS | `npx cap add ios` once on macOS, then `npm run ios` | Needs Xcode and CocoaPods. |
| Sync phones | `npm run cap:sync` | Copies the web build into the native projects. |
| Desktop | `npm run electron` | Builds and opens the Electron window. |

### Phones

The Android project lives in `android/` and allows plain http, because agents serve http on this
computer or the local network. The iOS project is not committed yet: run `npx cap add ios` on a Mac.

### Desktop

`electron/main.cjs` opens one window with the built app (`loadFile`), with `contextIsolation` on,
`nodeIntegration` off and the sandbox on. Pages loaded from `file://` send the origin `null`, so the
agent needs `'null'` in `corsOrigins` for the desktop app. Packaging installers (for example with
electron-builder) is not set up yet.

## Layout

| Path | Contents |
|---|---|
| `src/app/core/` | The agent client: `AgentClient` (typed HTTP and SSE), the SSE parser, schema checks, the transcript model, `AgentService`. |
| `src/app/connect/`, `sessions/`, `chat/` | The three screens. |
| `src/app/ui/icon.ts` | Feather icons, inlined. |
| `src/styles.css` | Design tokens (light and dark) and the `ds-*` components. |
| `android/` | The Capacitor Android project. |
| `electron/main.cjs` | The desktop shell. |
| `scripts/mock-agent.mjs` | The development mock agent. |

## License

MIT
