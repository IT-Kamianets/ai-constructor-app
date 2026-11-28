import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AgentService } from './core/agent.service';
import { Icon } from './ui/icon';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, Icon],
  template: `
    <a class="skip-link" href="#main">Skip to content</a>
    <header class="app-header">
      <a class="brand" routerLink="/" aria-label="Agent App, connect screen">
        <svg class="brand-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <rect x="2" y="4" width="20" height="16" rx="4" />
          <path d="M7 10l3 2-3 2M12 15h5" />
        </svg>
        <span>Agent App</span>
      </a>
      @if (agent.info(); as info) {
        <div class="agent-status" role="status">
          <span class="status-dot" aria-hidden="true"></span>
          <span class="agent-name">{{ info.agent.name }}</span>
          <span class="agent-model mono">{{ info.model }}</span>
        </div>
        <button
          type="button"
          class="ds-btn ds-btn-ghost ds-btn-sm"
          aria-label="Disconnect"
          (click)="disconnect()"
        >
          <app-icon name="log-out" />
          <span class="hide-narrow">Disconnect</span>
        </button>
      }
    </header>
    <main id="main" tabindex="-1">
      <router-outlet />
    </main>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      height: 100dvh;
    }
    .skip-link {
      position: absolute;
      left: 1rem;
      top: -3rem;
      padding: 0.5rem 0.75rem;
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      z-index: 10;
    }
    .skip-link:focus {
      top: 0.5rem;
    }
    .app-header {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      min-height: 3.5rem;
      padding: 0.5rem max(1rem, env(safe-area-inset-left)) 0.5rem
        max(1rem, env(safe-area-inset-right));
      padding-top: max(0.5rem, env(safe-area-inset-top));
      border-bottom: 1px solid var(--border);
      background: var(--card);
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: 600;
      text-decoration: none;
      border-radius: var(--radius-sm);
    }
    .brand-mark {
      width: 1.5rem;
      height: 1.5rem;
      fill: var(--primary);
      stroke: var(--primary-foreground);
      stroke-width: 1.75;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .agent-status {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      min-width: 0;
      margin-left: auto;
      font-size: 0.875rem;
    }
    .status-dot {
      width: 0.5rem;
      height: 0.5rem;
      border-radius: 50%;
      background: var(--success);
      flex: none;
    }
    .agent-name {
      font-weight: 500;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .agent-model {
      color: var(--muted-foreground);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    main {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-height: 0;
      overflow-y: auto;
    }
    main:focus {
      outline: none;
    }
    @media (max-width: 30rem) {
      .agent-model,
      .hide-narrow {
        display: none;
      }
    }
  `,
})
export class App {
  protected readonly agent = inject(AgentService);
  private readonly router = inject(Router);

  protected disconnect(): void {
    this.agent.disconnect();
    void this.router.navigate(['/']);
  }
}
