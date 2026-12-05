# ai-constructor-app

The **Agent App** starter of the [IT Kamianets AI Framework](https://ai.itkamianets.com) (AI ITKP):
start here to build an app that drives AI agents over their HTTP API, on the web and on the desktop,
where the app also installs and runs the agents and local models itself.

> Status: **0.4.0**. Built on the full [ngx-default](https://github.com/IT-Kamianets/ngx-default)
> template with a prerendered landing page, Google sign-in, settings that follow the account, and the
> chat from [`@wawjs/ai-ngx`](https://github.com/IT-Kamianets/ai-ngx), against the
> [`ai-api-schema`](https://github.com/IT-Kamianets/ai-api-schema) 0.2 contract. Web and desktop
> (Electron, with [`@wawjs/ai-host`](https://github.com/IT-Kamianets/ai-host)); phone builds come later.
> See [AGENTS.md](AGENTS.md).

## What the app does

The agent does the work and keeps the data; the app shows it.

- **Landing page**: public and prerendered with its SEO tags, sitemap and social image.
- **Sign in** with Google. Theme, language and your agent addresses are saved to the account, so they
  follow you to every device. Tokens are never saved to the account.
- **Connect**: enter the agent address and the token it printed, or pick a saved address. The app calls
  `GET /v1/info` and shows the agent, its model and its tools. The token stays on this device.
- **Projects**: the agent's projects and sessions. Create, rename and delete projects, start sessions,
  move sessions between projects.
- **Session**: send a message and watch the turn stream in: reply text, tool calls, results, and an
  approval card for tools that change something (Deny, Always for this session, Approve). Stop cancels
  the turn.
- **Profile and settings**: the Google account and sign out, theme, language, the agent to work with and
  the model new sessions run on (the agent lists its models).
- **This computer** (desktop app): install agents from the [catalog](https://ai.itkamianets.com/agents.json)
  or any agent CLI from npm, run them, set their provider (Claude or Ollama, also Ollama on another
  computer), API keys and autostart; install Ollama and download the models that fit the computer. The
  agents run on this computer and answer only on it.

## Start

```bash
git clone https://github.com/IT-Kamianets/ai-constructor-app my-agent-app
cd my-agent-app
rm -rf .git && git init
npm install
npm start            # http://localhost:4200
```

Then follow "Start an app from this starter" in [AGENTS.md](AGENTS.md): rebrand, set your `appId`,
domain and social image, add your screens.

## Connect to an agent

Any agent built on [`ai-core`](https://github.com/IT-Kamianets/ai-core) serves the API. An agent made
from [`ai-constructor-cli`](https://github.com/IT-Kamianets/ai-constructor-cli) starts it with
`my-agent --serve` (port 53011, prints the token) and allows the app's origin with `--cors`.

No agent at hand? `npm run dev-agent` starts a scripted development agent on
`http://127.0.0.1:53011` with the token `dev-token`, allowed from `http://localhost:4200`. It is a real
`ai-core` agent with a scripted model: projects, sessions, streaming and approvals work, and nothing needs
a key. A message with "note" asks for approval; "fail" makes the tool fail. Development only.

## Scripts

| Command | What it does |
|---|---|
| `npm start` | Dev server on http://localhost:4200. |
| `npm run build` | Production build: prerendered pages, the browser shell, `sitemap.xml` and `robots.txt` in `dist/app/browser`. |
| `npm test` | Unit tests: settings, saved addresses and model choice logic, translations (Vitest). |
| `npm run dev-agent` | The scripted development agent. |
| `npm run electron:install` | Once: Electron and electron-builder in `electron/`. |
| `npm run electron:dev` | The dev server in the desktop app, with live reload. |
| `npm run electron:pack` | Desktop installers in `electron/dist` (`:win`, `:mac`, `:linux`). |

## Deploy

Set your domain in `CNAME` and `siteUrl` in `src/data/company/company.json`; the deploy workflow then
publishes to GitHub Pages on every push to `master`. Add the domain to Firebase Auth authorized domains
and to your agent's CORS origins. Desktop installers are released from a `v*` tag by
`.github/workflows/electron-release.yml`; installed apps update from the GitHub release.

## License

MIT
