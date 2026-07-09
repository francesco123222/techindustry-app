import { inject, PLATFORM_ID } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { AuthService } from "../services/auth.service";
import { isPlatformBrowser } from "@angular/common";

export const userGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  if (authService.isLoggedIn()) {
    return true;
  }

  if (isPlatformBrowser(platformId)) {
    alert('Você já está autenticado no sistema!')
    router.navigate(['/']);
  }

  return false;
};
