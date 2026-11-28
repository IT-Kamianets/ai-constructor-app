import { inject } from '@angular/core';
import { type CanActivateFn, Router, type Routes } from '@angular/router';
import { AgentService } from './core/agent.service';

/** Screens past the connect screen need a checked connection; a reload resumes the saved one. */
const connected: CanActivateFn = async () => {
  const agent = inject(AgentService);
  const router = inject(Router);
  if (agent.connected() || (await agent.resume())) return true;
  return router.createUrlTree(['/']);
};

export const routes: Routes = [
  {
    path: '',
    title: 'Connect to an agent',
    loadComponent: () => import('./connect/connect').then((m) => m.ConnectPage),
  },
  {
    path: 'sessions',
    title: 'Sessions',
    canActivate: [connected],
    loadComponent: () => import('./sessions/sessions').then((m) => m.SessionsPage),
  },
  {
    path: 'sessions/:id',
    title: 'Chat',
    canActivate: [connected],
    loadComponent: () => import('./chat/chat').then((m) => m.ChatPage),
  },
  { path: '**', redirectTo: '' },
];
