import { inject } from '@angular/core';
import { CanActivateFn, Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isLoggedIn()) {
    router.navigate(['/login']);
    return false;
  }

  const allowedRoles: string[] | undefined = route.data?.['roles'];
  if (allowedRoles && allowedRoles.length > 0) {
    if (!auth.hasRole(...allowedRoles)) {
      router.navigate(['/dashboard']);
      return false;
    }
  }

  return true;
};
