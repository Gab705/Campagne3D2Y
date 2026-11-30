import { Component, inject, signal } from '@angular/core';

import { PageState } from '../../core/page-state';

@Component({
  selector: 'app-animated-background',
  templateUrl: './animated-background.html',
  host: {
    class: 'pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-white',
    'aria-hidden': 'true',
    '(window:scroll)': 'onScroll()',
  },
})
export class AnimatedBackground {
  protected readonly pageState = inject(PageState);

  // true dès que la page a défilé : sur mobile, le drone s'efface alors pour ne pas passer derrière le contenu
  protected readonly scrolled = signal(false);

  protected onScroll(): void {
    this.scrolled.set(window.scrollY > 40);
  }
}