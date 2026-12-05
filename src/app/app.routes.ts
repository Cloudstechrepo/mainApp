import { Routes } from '@angular/router';

import { FRONTEND_ROUTES } from './frontend/frontend.routes';

export const routes: Routes = [
  // Admin login  -> /admin/login   (must come BEFORE the 'admin' area route)
  {
    path: 'admin',
    loadComponent: () =>
      import('./frontend/components/pages/login/login').then(m => m.Login),
  },

  // Admin panel  -> /admin/overview
  {
    path: 'admin',
    loadChildren: () =>
      import('./backend/backend.routes').then(m => m.BACKEND_ROUTES),
  },

  // Public website (this was missing, which caused the productDetails error)
  ...FRONTEND_ROUTES,

  { path: '**', redirectTo: '' },
];