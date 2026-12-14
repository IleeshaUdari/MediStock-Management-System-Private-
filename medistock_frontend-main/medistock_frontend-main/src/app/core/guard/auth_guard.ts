import { inject } from '@angular/core';
import { CanActivateFn, CanMatchFn, Router, UrlTree } from '@angular/router';
import { AuthStateService } from '../../features/auth/services/auth-state.service';
import { UserRole } from '../models/auth-model';

function roleHomePath(role: UserRole | null): string {
  switch (role) {
    case 'admin':
      return '/admin/dashboard';
    case 'pharmacy':
      return '/pharmacy/dashboard';
    case 'customer':
    default:
      return '/home';
  }
}

function checkAccess(allowedRoles: UserRole[] | undefined): boolean | UrlTree {
  const authState = inject(AuthStateService);
  const router = inject(Router);

  if (!authState.isAuthenticated()) {
    return router.createUrlTree(['/login']);
  }

  if (!allowedRoles || allowedRoles.length === 0) {
    return true;
  }

  const currentRole = authState.role();

  if (currentRole && allowedRoles.includes(currentRole)) {
    return true;
  }

  return router.createUrlTree([roleHomePath(currentRole)]);
}

export const authGuard: CanActivateFn = (route) => {
  const allowedRoles = route.data?.['roles'] as UserRole[] | undefined;
  return checkAccess(allowedRoles);
};

export const authMatchGuard: CanMatchFn = (route) => {
  const allowedRoles = route.data?.['roles'] as UserRole[] | undefined;
  return checkAccess(allowedRoles);
};


