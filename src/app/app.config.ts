import { type ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding, withHashLocation } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Hash URLs work the same on the web, in Capacitor and in Electron's file:// pages.
    provideRouter(routes, withHashLocation(), withComponentInputBinding()),
  ],
};
