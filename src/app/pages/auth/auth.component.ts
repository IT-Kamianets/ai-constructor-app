import { NgOptimizedImage } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateDirective } from '@wawjs/ngx-translate';
import { ButtonDirective } from '@wawjs/ngx-ui';
import { AuthService } from '../../feature/auth/auth.service';
import { companyProfile } from '../../feature/company/company.data';

@Component({
	imports: [NgOptimizedImage, ButtonDirective, TranslateDirective],
	template: `
		<div class="app-page flex flex-1 items-center justify-center">
			<section class="app-card w-full max-w-md p-8 text-center" aria-labelledby="auth-title">
				<img
					class="mx-auto h-14 w-auto"
					alt=""
					ngSrc="logo.png"
					width="56"
					height="56"
					priority
				/>
				<h1
					id="auth-title"
					class="mt-5 text-2xl font-semibold tracking-[-0.02em] text-[var(--c-text-strong)]"
				>
					<span translate>Sign in to</span> {{ company.name }}
				</h1>
				<p class="mt-3 text-sm leading-6 text-[var(--c-text)]" translate>
					Your projects and the sessions in them are saved to your Google account, so they
					follow you to every device.
				</p>

				@if (auth.error(); as message) {
					<div class="app-alert mt-6 text-left" role="alert">
						<span class="material-symbols-outlined text-[20px]" aria-hidden="true"
							>error</span
						>
						<p [translate]="message">{{ message }}</p>
					</div>
				}

				<button
					wbutton
					class="mt-6 w-full"
					icon="login"
					[loading]="auth.busy()"
					(wClick)="signIn()"
				>
					<span translate>Sign in with Google</span>
				</button>

				<p class="app-hint mt-6" translate>
					The agent token is never stored in your account: it stays on this device.
				</p>
			</section>
		</div>
	`,
})
export class AuthComponent {
	private readonly _router = inject(Router);
	private readonly _route = inject(ActivatedRoute);

	protected readonly auth = inject(AuthService);
	protected readonly company = companyProfile;

	protected async signIn() {
		if (await this.auth.signInWithGoogle()) {
			const next = this._route.snapshot.queryParamMap.get('next');

			// Only paths inside the app, never another site.
			await this._router.navigateByUrl(
				next?.startsWith('/') && !next.startsWith('//') ? next : '/projects',
			);
		}
	}
}
