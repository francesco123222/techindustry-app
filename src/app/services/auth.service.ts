import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class AuthService {

  private perfilUsuarioAtual: 'USER' | 'ADMIN' = 'ADMIN';

  constructor() { }

  hasRole(role: 'USER' | 'ADMIN'): boolean {
    return this.perfilUsuarioAtual === role;
  }

   canCreateComponent(): boolean {
    return this.hasRole('USER');
  }

   canEditComponent(): boolean {
    return this.hasRole('ADMIN');
   }
}
