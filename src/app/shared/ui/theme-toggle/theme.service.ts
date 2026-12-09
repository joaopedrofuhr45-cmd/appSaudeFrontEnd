import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  isDark = false;

  constructor() {
    const saved = this.readSavedTheme();
    const prefersDark = this.document.defaultView?.matchMedia?.('(prefers-color-scheme: dark)')?.matches ?? false;
    this.isDark = saved ? saved === 'dark' : prefersDark;
    this.applyTheme();
  }

  toggle(): void {
    this.isDark = !this.isDark;
    this.applyTheme();
    try {
      this.document.defaultView?.localStorage.setItem('appsaude-theme', this.isDark ? 'dark' : 'light');
    } catch {
      // Armazenamento pode estar bloqueado; o tema continua ativo nesta sessão.
    }
  }

  private readSavedTheme(): string | null {
    try {
      return this.document.defaultView?.localStorage.getItem('appsaude-theme') ?? null;
    } catch {
      return null;
    }
  }

  private applyTheme(): void {
    this.document.documentElement.setAttribute('data-theme', this.isDark ? 'dark' : 'light');
    this.document.documentElement.style.colorScheme = this.isDark ? 'dark' : 'light';
  }
}
