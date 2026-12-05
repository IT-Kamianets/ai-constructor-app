import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { AiAgentStore } from '@wawjs/ai-ngx';

/**
 * Temporary copy of `aiConnectedGuard` from @wawjs/ai-ngx 0.1.0, which calls `inject(Router)` after
 * an `await` (outside the injection context, error NG0203) whenever the page is opened without a
 * live connection. Same behavior, with both injections before the await. Remove it once ai-ngx
 * ships the fix.
 */
export const connectedGuard: CanActivateFn = async (_route, state) => {
	const agent = inject(AiAgentStore);
	const router = inject(Router);

	if (agent.connected() || (await agent.resume())) {
		return true;
	}

	return router.createUrlTree([agent.config.connectPath ?? '/connect'], {
		queryParams: { next: state.url },
	});
};
