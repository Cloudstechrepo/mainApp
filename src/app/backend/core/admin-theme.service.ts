import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark';
const KEY = 'admin-theme';

/** Theme is applied to <html data-admin-theme> ONLY while the admin area is open,
 *  so your public frontend styles are never touched. SSR-safe. */
@Injectable({ providedIn: 'root' })
export class AdminThemeService {
  private doc = inject(DOCUMENT);
  private browser = isPlatformBrowser(inject(PLATFORM_ID));
  readonly mode = signal<ThemeMode>(this.initial());
  readonly searchQuery = signal('');

  apply() { if (this.browser) this.doc.documentElement.setAttribute('data-admin-theme', this.mode()); }
  detach() { if (this.browser) this.doc.documentElement.removeAttribute('data-admin-theme'); }
  toggle() {
    this.mode.update(m => (m === 'dark' ? 'light' : 'dark'));
    if (this.browser) localStorage.setItem(KEY, this.mode());
    this.apply();
  }

  private initial(): ThemeMode {
    if (!this.browser) return 'light';
    const saved = localStorage.getItem(KEY) as ThemeMode | null;
    return saved ?? 'light';
  }
}
