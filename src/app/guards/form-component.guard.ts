import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const formComponentGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  if (authService.hasRole('USER') || authService.hasRole('ADMIN')) {
    return true;
  }

  // CORREÇÃO SSR: Protege o alert do ambiente do servidor
  if (isPlatformBrowser(platformId)) {
    alert('Acesso negado! Faça login para acessar o formulário.');
    router.navigate(['/']);
  }

  return false;
};
