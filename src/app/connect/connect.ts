import { Component, inject, signal } from '@angular/core';
import { form, FormField, required, submit, validate } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { describeError } from '../core/agent-client';
import { AgentService, DEFAULT_AGENT_URL } from '../core/agent.service';
import { Icon } from '../ui/icon';

interface ConnectModel {
  url: string;
  token: string;
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

@Component({
  selector: 'app-connect',
  imports: [FormField, Icon],
  templateUrl: './connect.html',
  styleUrl: './connect.css',
})
export class ConnectPage {
  protected readonly agent = inject(AgentService);
  private readonly router = inject(Router);

  protected readonly origin = globalThis.location?.origin ?? '';
  protected readonly error = signal<string | null>(null);
  protected readonly busy = signal(false);

  private readonly model = signal<ConnectModel>({
    url: this.agent.connection()?.url ?? DEFAULT_AGENT_URL,
    token: this.agent.connection()?.token ?? '',
  });

  protected readonly connectForm = form(this.model, (path) => {
    required(path.url, { message: 'Enter the agent address.' });
    validate(path.url, ({ value }) =>
      value() && !isHttpUrl(value())
        ? { kind: 'url', message: 'Use a full address, such as http://127.0.0.1:53011.' }
        : undefined,
    );
    required(path.token, { message: 'Paste the token the agent printed.' });
  });

  protected async connect(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    this.error.set(null);
    await submit(this.connectForm, async (fields) => {
      this.busy.set(true);
      try {
        await this.agent.connect(fields().value());
      } catch (error) {
        this.error.set(describeError(error));
      } finally {
        this.busy.set(false);
      }
      return undefined;
    });
  }

  protected openSessions(): void {
    void this.router.navigate(['/sessions']);
  }

  protected change(): void {
    this.agent.disconnect();
  }

  protected forget(): void {
    this.agent.forget();
    this.model.set({ url: DEFAULT_AGENT_URL, token: '' });
  }
}
