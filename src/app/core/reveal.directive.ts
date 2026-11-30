import { Directive, ElementRef, OnDestroy, OnInit, inject, input } from '@angular/core';

// Usage : <div appReveal> ou <div [appReveal]="200"> (délai en ms).
// L'élément apparaît en douceur la première fois qu'il entre dans l'écran.
@Directive({
  selector: '[appReveal]',
  host: { class: 'reveal' },
})
export class RevealDirective implements OnInit, OnDestroy {
  // Sans valeur (attribut vide) ou avec une valeur invalide, le délai est de 0 ms
  readonly delay = input(0, { alias: 'appReveal', transform: (value: string | number) => Number(value) || 0 });

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private observer?: IntersectionObserver;

  ngOnInit(): void {
    this.element.style.transitionDelay = `${this.delay()}ms`;
    // 15 % de l'élément visible suffit à déclencher l'animation
    this.observer = new IntersectionObserver(entries => this.showWhenVisible(entries), { threshold: 0.15 });
    this.observer.observe(this.element);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  private showWhenVisible(entries: IntersectionObserverEntry[]): void {
    if (!entries.some(entry => entry.isIntersecting)) return;
    this.element.classList.add('is-visible');
    // Animation jouée une seule fois : on arrête d'observer
    this.observer?.disconnect();
  }
}
