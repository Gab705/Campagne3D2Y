import { Component } from '@angular/core';

import { AnimatedBackground } from './components/animated-background/animated-background';
import { Header } from './components/header/header';
import { Faq } from './pages/faq/faq';

@Component({
  selector: 'app-root',
  imports: [AnimatedBackground, Header, Faq],
  templateUrl: './app.html',
  host: { class: 'flex min-h-screen flex-col' },
})
export class App {}
