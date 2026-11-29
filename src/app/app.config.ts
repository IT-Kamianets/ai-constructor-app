import { ApplicationConfig, inject, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { buildAbsoluteUrl, buildSeoTitleSuffix, provideNgxDefaultSeo } from '@wawjs/ngx-default';
import { provideNgxCore } from '@wawjs/ngx-core';
import { provideTranslate } from '@wawjs/ngx-translate';
import { provideNgxUi, provideStartup, provideStartupTask } from '@wawjs/ngx-ui';
import { environment } from '../environments/environment';
import uaTranslations from '../i18n/ua.json';
import { routes } from './app.routes';
import { AuthService } from './feature/auth/auth.service';
import { companyProfile } from './feature/company/company.data';

export const appConfig: ApplicationConfig = {
	providers: [
		provideBrowserGlobalErrorListeners(),
		provideHttpClient(withFetch()),
		provideNgxCore({
			meta: {
				applyFromRoutes: true,
				useTitleSuffix: true,
				defaults: {
					// A page without its own title; never the app name, or it would read "<name> | <name>".
					title: 'Chat with your agent',
					titleSuffix: buildSeoTitleSuffix(companyProfile),
					description: companyProfile.defaultSeo.description,
					image: buildAbsoluteUrl(
						companyProfile.siteUrl,
						companyProfile.defaultSeo.image,
					),
					robots: companyProfile.defaultSeo.robots,
				},
			},
		}),
		provideNgxDefaultSeo({
			siteUrl: companyProfile.siteUrl,
		}),
		provideNgxUi(),
		// The session route reads its id as an input.
		provideRouter(routes, withComponentInputBinding()),
		provideTranslate({
			defaultLanguage: environment.defaultLanguage,
			languages: environment.languages,
			// English is the source text; Ukrainian is bundled so the first screen is already translated.
			translations: { ua: uaTranslations, en: {} },
		}),
		// The app runs in the browser only (index.html sets data-startup="always"): the startup screen
		// stays until Firebase reports who is signed in, so guards never flash the sign-in page.
		provideStartup(),
		provideStartupTask('auth', () => inject(AuthService).whenReady()),
	],
};
