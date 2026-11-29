import { Component, inject, signal } from '@angular/core';
import { form, required, submit, validate } from '@angular/forms/signals';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateDirective } from '@wawjs/ngx-translate';
import { ButtonDirective, InputComponent } from '@wawjs/ngx-ui';
import { environment } from '../../../environments/environment';
import { describeError } from '../../feature/agent/agent-client';
import { AgentService } from '../../feature/agent/agent.service';

interface ConnectModel {
	url: string;
	token: string;
}

function _isHttpUrl(value: string): boolean {
	try {
		const url = new URL(value.trim());

		return url.protocol === 'http:' || url.protocol === 'https:';
	} catch {
		return false;
	}
}

@Component({
	imports: [ButtonDirective, InputComponent, TranslateDirective],
	templateUrl: './connect.component.html',
})
export class ConnectComponent {
	private readonly _router = inject(Router);
	private readonly _route = inject(ActivatedRoute);

	protected readonly agent = inject(AgentService);
	protected readonly origin = globalThis.location?.origin ?? '';
	protected readonly error = signal<string | null>(null);
	protected readonly busy = signal(false);

	private readonly _model = signal<ConnectModel>({
		url: this.agent.connection()?.url ?? environment.defaultAgentUrl,
		token: this.agent.connection()?.token ?? '',
	});

	protected readonly connectForm = form(this._model, (path) => {
		required(path.url, { message: 'Enter the agent address.' });
		validate(path.url, ({ value }) =>
			value() && !_isHttpUrl(value())
				? { kind: 'url', message: 'Use a full address, such as http://127.0.0.1:53011.' }
				: undefined,
		);
		required(path.token, { message: 'Paste the token the agent printed.' });
	});

	protected async connect(event: SubmitEvent) {
		event.preventDefault();
		this.error.set(null);
		await submit(this.connectForm, async (fields) => {
			this.busy.set(true);

			try {
				await this.agent.connect(fields().value());
				// Arrived here from a deep link: go back to it.
				const next = this._route.snapshot.queryParamMap.get('next');

				if (next?.startsWith('/') && !next.startsWith('//')) {
					await this._router.navigateByUrl(next);
				}
			} catch (error) {
				this.error.set(describeError(error));
			} finally {
				this.busy.set(false);
			}

			return undefined;
		});
	}

	protected openProjects() {
		void this._router.navigate(['/projects']);
	}

	protected change() {
		this.agent.disconnect();
	}

	protected forget() {
		this.agent.forget();
		this._model.set({ url: environment.defaultAgentUrl, token: '' });
	}
}
