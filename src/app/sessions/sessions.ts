import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import type { SessionSummary } from 'ai-api-schema';
import { describeError } from '../core/agent-client';
import { AgentService } from '../core/agent.service';
import { Icon } from '../ui/icon';

@Component({
  selector: 'app-sessions',
  imports: [RouterLink, DatePipe, Icon],
  templateUrl: './sessions.html',
  styleUrl: './sessions.css',
})
export class SessionsPage {
  private readonly agent = inject(AgentService);
  private readonly router = inject(Router);

  protected readonly sessions = signal<SessionSummary[] | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly creating = signal(false);
  protected readonly sorted = computed(() =>
    [...(this.sessions() ?? [])].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
  );

  constructor() {
    void this.load();
  }

  protected async load(): Promise<void> {
    const client = this.agent.client();
    if (!client) return;
    this.error.set(null);
    try {
      this.sessions.set((await client.listSessions()).sessions);
    } catch (error) {
      this.error.set(describeError(error));
    }
  }

  protected async create(): Promise<void> {
    const client = this.agent.client();
    if (!client || this.creating()) return;
    this.creating.set(true);
    this.error.set(null);
    try {
      const session = await client.createSession({});
      await this.router.navigate(['/sessions', session.id]);
    } catch (error) {
      this.error.set(describeError(error));
    } finally {
      this.creating.set(false);
    }
  }

  protected messages(count: number): string {
    return count === 1 ? '1 message' : `${count} messages`;
  }
}
