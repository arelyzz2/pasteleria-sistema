import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../api/auth.service';

/** Solo usuarios logueados */
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.estaAutenticado()) return true;
  return router.createUrlTree(['/login']);
};

/** Solo ADMIN */
export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.estaAutenticado() && auth.esAdmin()) return true;
  if (auth.estaLogueado()) return router.createUrlTree(['/cliente']);
  return router.createUrlTree(['/login']);
};
