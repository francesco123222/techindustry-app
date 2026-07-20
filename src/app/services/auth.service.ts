import { isPlatformBrowser } from '@angular/common';
import { Inject, Injectable, PLATFORM_ID, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class AuthService {

  perfilUsuarioAtual = signal<'USER' | 'ADMIN' | null>(null);
  nomeUsuarioAtual = signal<string | null>(null);
  private isBrowser: boolean;

  setUsuario(usuario: string) {
    this.nomeUsuarioAtual.set(usuario);

    if (this.isBrowser) {
      localStorage.setItem('nome_usuario', usuario);
  }
}

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);

    if (this.isBrowser) {
      const salvo = localStorage.getItem('perfil_usuario') as 'USER' | 'ADMIN' | null;
      const usuario = localStorage.getItem('nome_usuario');
      if (salvo) {
        this.perfilUsuarioAtual.set(salvo);
      }
      if (usuario) {
        this.nomeUsuarioAtual.set(usuario);
      }
    }
   }

  hasRole(role: 'USER' | 'ADMIN'): boolean {
    if (!this.isBrowser) {
      return true; // Permite dá F5 na página
    }

    return this.perfilUsuarioAtual() === role;
  }

  canRegisterInSystem(): boolean {
    return this.perfilUsuarioAtual() === null;
  }

  canLoginInSystem(): boolean {
    return this.perfilUsuarioAtual() === null;
  }

   canCreateComponent(): boolean {
    return this.hasRole('USER');
  }

   canEditComponent(): boolean {
    return this.hasRole('ADMIN');
   }

   isLoggedIn(): boolean {
    if (!this.isBrowser) {
      return true; // true para dar F5 na página e false para não dar
    }

    return this.perfilUsuarioAtual() !== null;
   }

   simulatedLoginAsUser(): void {
    this.perfilUsuarioAtual.set('USER');
    if (this.isBrowser) {
      localStorage.setItem('perfil_usuario', 'USER')
    }
   }

   simulatedLoginAsAdmin(): void {
    this.perfilUsuarioAtual.set('ADMIN');
    if (this.isBrowser) {
      localStorage.setItem('perfil_usuario', 'ADMIN')
    }
   }

   logout(): void {
    this.perfilUsuarioAtual.set(null);
    this.nomeUsuarioAtual.set(null);
    if (this.isBrowser) {
      localStorage.removeItem('perfil_usuario');
      localStorage.removeItem('nome_usuario');
    }
  }
}
