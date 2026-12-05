import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: 'admin/**', renderMode: RenderMode.Client },   // <-- add this

  // ...your existing entries (productDetails/* etc.) stay as they are
  { path: '**', renderMode: RenderMode.Prerender },      // or whatever you already have
];