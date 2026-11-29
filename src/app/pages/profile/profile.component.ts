import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LanguageService, TranslateDirective, TranslateService } from '@wawjs/ngx-translate';
import { AvatarComponent, ButtonDirective, ThemeService } from '@wawjs/ngx-ui';
import { AgentService } from '../../feature/agent/agent.service';
import { AuthService } from '../../feature/auth/auth.service';

@Component({
	imports: [RouterLink, AvatarComponent, ButtonDirective, TranslateDirective],
	templateUrl: './profile.component.html',
})
export class ProfileComponent {
	private readonly _router = inject(Router);
	private readonly _theme = inject(ThemeService);
	private readonly _languages = inject(LanguageService);
	private readonly _translate = inject(TranslateService);

	protected readonly auth = inject(AuthService);
	protected readonly agent = inject(AgentService);
	protected readonly mode = computed(() => this._theme.mode() ?? 'light');
	protected readonly language = this._languages.language;
	protected readonly languages = computed(() => this._languages.languages());
	protected readonly signingOut = signal(false);
	protected readonly forgotten = signal(false);

	protected setMode(mode: 'light' | 'dark') {
		this._theme.setMode(mode);
	}

	protected async setLanguage(event: Event) {
		await this._translate.setLanguage((event.target as HTMLSelectElement).value);
	}

	protected async signOut() {
		this.signingOut.set(true);

		try {
			await this.auth.signOut();
			await this._router.navigate(['/auth']);
		} finally {
			this.signingOut.set(false);
		}
	}

	protected forget() {
		this.agent.forget();
		this.forgotten.set(true);
	}
}
