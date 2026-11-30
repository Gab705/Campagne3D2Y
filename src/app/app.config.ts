import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';

// Une seule page : pas de routeur nécessaire
export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners()],
};
