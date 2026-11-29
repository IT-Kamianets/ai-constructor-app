# ai-constructor-app

The **Agent App** starter of the [IT Kamianets AI Framework](https://ai.itkamianets.com) (AI ITKP):
start here to build an app that drives an AI agent over its HTTP API.

> Status: **0.2.0**. Built on the [ngx-default](https://github.com/IT-Kamianets/ngx-default) template.
> Google sign-in, projects saved to the account, and a streaming chat with tool calls and approvals,
> against the [`ai-api-schema`](https://github.com/IT-Kamianets/ai-api-schema) 0.1 contract. Web only
> for now; phone and desktop builds come later. See [AGENTS.md](AGENTS.md).

## What the app does

- **Sign in** with Google. Projects are saved to the account, so they follow the user to every device.
- **Connect**: enter the agent address and the token it printed. The app calls `GET /v1/info`, shows
  the agent, its model and its tools, and refuses an agent whose `schemaVersion` it does not speak.
  The token stays on this device.
- **Projects**: group the agent's sessions the way you work. Create, rename and delete projects, start
  a session in a project, move sessions between projects. Sessions started elsewhere show under
  "Not in a project".
- **Session**: send a message and watch the turn stream in: reply text, tool calls, results, errors,
  and an approval card for tools that change something (**Deny**, **Always for this session**,
  **Approve**). **Stop** (or Esc) cancels the turn. A message written while a turn runs waits for it.
- **Profile and settings**: the Google account and sign out, theme, language, and the agent
  connection.

## Start

```bash
git clone https://github.com/IT-Kamianets/ai-constructor-app my-agent-app
cd my-agent-app
rm -rf .git && git init
npm install
npm start            # http://localhost:4200
```

Then follow "Start an app from this starter" in [AGENTS.md](AGENTS.md): rebrand, set your `appId`,
add your screens.

## Connect to an agent

An agent built on [`ai-core`](https://github.com/IT-Kamianets/ai-core) serves the API with
`agent.serve()`. A browser only lets the app call it when the agent allows the app's origin:

```ts
const server = await agent.serve({ port: 53011, corsOrigins: ['http://localhost:4200'] });
console.log(server.url, server.token);
```

Paste `server.url` and `server.token` into the connect screen.

No agent at hand? `npm run mock-agent` starts a scripted mock on `http://127.0.0.1:53011` with the
token `dev-token`, allowed from `http://localhost:4200`. It streams a turn with a tool call and an
approval request; a message containing "fail" makes the tool fail. It is a development aid only.

## Scripts

| Command | What it does |
|---|---|
| `npm start` | Dev server on http://localhost:4200. |
| `npm run build` | Production build in `dist/app/browser`. |
| `npm test` | Unit tests of the agent client, the transcript model and project grouping (Vitest). |
| `npm run mock-agent` | The scripted development agent. |

## License

MIT
