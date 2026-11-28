# Agent Guide: ai-constructor-app

This is the **Agent App** constructor of the IT Kamianets AI Framework (AI ITKP): the starter repository
for apps that drive an agent over its HTTP API. One Angular project ships to the web, to Android and iOS
with Capacitor, and to Windows, macOS and Linux with Electron. The agent itself runs elsewhere, usually
on the user's computer.

- Constructor page: https://ai.itkamianets.com/constructors/app
- Architecture (apps and the HTTP API): https://ai.itkamianets.com/docs/architecture
- Security: https://ai.itkamianets.com/docs/security
- The contract: https://ai.itkamianets.com/packages/ai-api-schema

Status: initialized with docs only. The Angular project is created once `ai-api-schema` has its first
draft of sessions, messages, events and approvals, because the app is built against that contract.

## Planned layout

| Path | Contents |
|---|---|
| `src/` | The Angular app: its screens and the connection to the agent. |
| `android/`, `ios/` | The Capacitor projects for the phone apps. |
| `electron/` | The desktop shell for Windows, macOS and Linux. |
| `package.json` | Angular, Capacitor and Electron, and the scripts that build each platform. |

## Planned features

- Chat with streamed replies and tool calls, as the HTTP API sends them.
- Choose which agent to connect to.
- One codebase for the web, Android, iOS and desktop.
- Sessions kept between launches.

## How the project is created

1. Start from the `@wawjs/ngx-default` template (Angular 22, the same base as the framework sites), as a
   browser-only app: no prerendering, the screens need a live agent.
2. Add `ai-api-schema` and validate every request and streamed event against it.
3. Handle every event type: text, tool call, tool result, approval request, error and done. Approval
   requests need a screen where the user approves or denies.
4. Add Capacitor (Android, iOS) and Electron (desktop) with one build script per platform.

## Rules

- Build against the `ai-api-schema` contract, not against agent internals. Every response carries the
  schema version, so the app can tell when the agent is newer than it knows.
- Keep privileged work out of the app: files, installation and editors run on the agent host only.
- Never store or forward agent-host secrets.
- Pairing and remote access are open security questions in the framework. The `ai-core` HTTP API listens
  on the agent's computer only by default; do not invent a pairing scheme as if it were final.

## Writing and commits

- Never use the em dash in any text: code, comments, docs or commit messages.
- Commit messages carry no Co-Authored-By or other AI attribution.
