import { computed, Service, signal } from '@angular/core';
import type { AgentInfo } from 'ai-api-schema';
import { AgentClient, type Connection } from './agent-client';

const STORAGE_KEY = 'ai-constructor-app.connection';

/** The default address of an agent on this computer; the port is the one the agent prints. */
export const DEFAULT_AGENT_URL = 'http://127.0.0.1:53011';

function load(): Connection | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<Connection>;
    return typeof value.url === 'string' && typeof value.token === 'string'
      ? { url: value.url, token: value.token }
      : null;
  } catch {
    return null;
  }
}

function save(connection: Connection | null): void {
  try {
    if (connection) localStorage.setItem(STORAGE_KEY, JSON.stringify(connection));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage can be blocked (private windows, some webviews): the app still works for this run.
  }
}

/**
 * The agent this app talks to: the saved connection, the client for it and the agent's info.
 * The token is the one the agent printed for apps; it is kept in this device's storage only.
 */
@Service()
export class AgentService {
  private readonly saved = signal<Connection | null>(load());
  private readonly agentInfo = signal<AgentInfo | null>(null);

  /** The remembered connection, used to fill the connect form. */
  readonly connection = this.saved.asReadonly();
  /** The agent's info, set once a connection is checked in this run. */
  readonly info = this.agentInfo.asReadonly();
  readonly connected = computed(() => this.agentInfo() !== null);
  readonly client = computed(() => {
    const connection = this.saved();
    return connection && this.agentInfo() ? new AgentClient(connection) : null;
  });

  /** Checks a connection with GET /v1/info and remembers it when the agent answers compatibly. */
  async connect(connection: Connection): Promise<AgentInfo> {
    const client = new AgentClient(connection);
    const info = await client.info();
    const normalized = { url: client.url, token: connection.token.trim() };
    save(normalized);
    this.saved.set(normalized);
    this.agentInfo.set(info);
    return info;
  }

  /** Reconnects with the remembered connection, for a reload on a deep link. */
  async resume(): Promise<boolean> {
    const connection = this.saved();
    if (!connection) return false;
    try {
      await this.connect(connection);
      return true;
    } catch {
      return false;
    }
  }

  /** Leaves the agent but keeps the saved connection to fill the form. */
  disconnect(): void {
    this.agentInfo.set(null);
  }

  /** Forgets the saved address and token on this device. */
  forget(): void {
    save(null);
    this.saved.set(null);
    this.agentInfo.set(null);
  }
}
