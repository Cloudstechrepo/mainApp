import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/auth.guard';
import { ShellComponent } from './layout/shell/shell.component';

export const BACKEND_ROUTES: Routes = [
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        canActivate: [roleGuard],
        data: { roles: ['Admin', 'Editor', 'User'] },
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
      },
      {
        path: 'home',
        canActivate: [roleGuard],
        data: { roles: ['Admin', 'Editor'] },
        loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent),
      },
      {
        path: 'about-us',
        canActivate: [roleGuard],
        data: { roles: ['Admin', 'Editor'] },
        loadComponent: () => import('./features/about-us/about-us.component').then(m => m.AboutUsComponent),
      },
      {
        path: 'vision',
        canActivate: [roleGuard],
        data: { roles: ['Admin', 'Editor'] },
        loadComponent: () => import('./features/vision/vision.component').then(m => m.VisionComponent),
      },
      {
        path: 'mission',
        canActivate: [roleGuard],
        data: { roles: ['Admin', 'Editor'] },
        loadComponent: () => import('./features/mission/mission.component').then(m => m.MissionComponent),
      },
      {
        path: 'our-services',
        canActivate: [roleGuard],
        data: { roles: ['Admin', 'Editor'], permissions: ['Services.Read'] },
        loadComponent: () => import('./features/our-services/our-services.component').then(m => m.OurServicesComponent),
      },
      {
        path: 'careers',
        canActivate: [roleGuard],
        data: { roles: ['Admin', 'Editor'] },
        loadComponent: () => import('./features/careers/careers.component').then(m => m.CareersComponent),
      },
      {
        path: 'contact-us',
        canActivate: [roleGuard],
        data: { roles: ['Admin', 'Editor'] },
        loadComponent: () => import('./features/contact-us/contact-us.component').then(m => m.ContactUsComponent),
      },
      {
        path: 'users',
        canActivate: [roleGuard],
        data: { roles: ['Admin'], permissions: ['Users.Read'] },
        loadComponent: () => import('./features/users/users.component').then(m => m.UsersComponent),
      },
      {
        path: 'roles-permission',
        canActivate: [roleGuard],
        data: { roles: ['Admin'], permissions: ['Roles.Read'] },
        loadComponent: () => import('./features/roles-permission/roles-permission.component').then(m => m.RolesPermissionComponent),
      },
      {
        path: 'overview',
        canActivate: [roleGuard],
        data: { roles: ['Admin', 'Editor', 'User'] },
        loadComponent: () => import('./features/overview/overview.component').then(m => m.OverviewComponent),
      },
      {
        path: ':section',
        canActivate: [roleGuard],
        data: { roles: ['Admin', 'Editor', 'User'] },
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
      },
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
    ],
  },
];
