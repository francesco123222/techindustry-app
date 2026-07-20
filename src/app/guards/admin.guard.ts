import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const adminGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID); // Injeta o identificador da plataforma atual

  if (authService.hasRole('ADMIN')) {
    return true;
  }

  // CORREÇÃO SSR: Só dispara o alert se estiver rodando no navegador do cliente
  if (isPlatformBrowser(platformId)) {
    alert('Acesso negado! Apenas administradores podem consultar, listar componentes, entre demais outras atribuições.');
    router.navigate(['/']);
  }

  return false;
};
