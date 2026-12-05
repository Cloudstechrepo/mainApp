import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID, inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AdminToastService } from './admin-toast.service';
import { AuthSessionService } from './auth-session.service';

export const authGuard: CanActivateFn = () => {
  const platformId = inject(PLATFORM_ID);
  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  const session = inject(AuthSessionService);
  const router = inject(Router);
  const toast = inject(AdminToastService);

  return session.verifySession().pipe(
    map(valid => {
      if (valid) return true;
      toast.warning('Please sign in to continue.');
      return router.createUrlTree(['/admin']);
    })
  );
};

export const roleGuard: CanActivateFn = route => {
  const platformId = inject(PLATFORM_ID);
  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  const session = inject(AuthSessionService);
  const router = inject(Router);
  const toast = inject(AdminToastService);

  const requiredRoles = route.data?.['roles'] as string[] | undefined;
  const requiredPermissions = route.data?.['permissions'] as string[] | undefined;

  return session.verifySession().pipe(
    map(valid => {
      if (!valid) {
        toast.warning('Please sign in to continue.');
        return router.createUrlTree(['/admin']);
      }

      if (!session.hasRole(requiredRoles) || !session.hasPermission(requiredPermissions)) {
        toast.error('You do not have permission to access this section.');
        return router.createUrlTree(['/admin/dashboard']);
      }

      return true;
    })
  );
};
