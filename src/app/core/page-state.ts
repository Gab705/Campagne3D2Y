import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class PageState {
  // true : le drone et la caméra du fond sont cachés
  readonly hideDecor = signal(false);
}