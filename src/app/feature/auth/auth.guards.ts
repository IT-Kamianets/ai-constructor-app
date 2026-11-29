import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/** Screens that need a Google account send everyone else to the sign-in page and back. */
export const signedInGuard: CanActivateFn = async (_route, state) => {
	const auth = inject(AuthService);
	const router = inject(Router);

	await auth.whenReady();

	return auth.signedIn()
		? true
		: router.createUrlTree(['/auth'], { queryParams: { next: state.url } });
};

/** The sign-in page itself is for signed-out users only. */
export const signedOutGuard: CanActivateFn = async () => {
	const auth = inject(AuthService);
	const router = inject(Router);

	await auth.whenReady();

	return auth.signedIn() ? router.createUrlTree(['/projects']) : true;
};
