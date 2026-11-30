import { Component, HostListener, signal } from '@angular/core';

import { SITE } from '../../core/site.config';

const SCROLL_THRESHOLD = 24;

@Component({
  selector: 'app-header',
  templateUrl: './header.html',
})
export class Header {
  protected readonly site = SITE;
  protected readonly isScrolled = signal(false);

  // Le header devient blanc et plus compact dès que la page défile
  @HostListener('window:scroll')
  protected updateScrollState(): void {
    this.isScrolled.set(window.scrollY > SCROLL_THRESHOLD);
  }
}
