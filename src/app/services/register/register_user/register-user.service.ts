import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { InterfaceUserRegister } from '../../../site/user/register/interface-userregister';
import { catchError, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class UserRegisterService {
  private http = inject(HttpClient);
  private URL_API = 'http://localhost:8080/api/cadastrar-usuario';

  registrarUsuario(userData: InterfaceUserRegister){
    return this.http.post(this.URL_API, userData).pipe(
        catchError((err: HttpErrorResponse) => {
          const backendMessage = err.error?.message || '';
          let erroFormatado = { campo: 'desconhecido', mensagem: 'Erro inesperado.'}

          if (backendMessage.toLowerCase().includes('nome') || backendMessage.toLowerCase().includes('usurio')) {
            erroFormatado = { campo: 'usuario', mensagem: backendMessage || 'Este nome de usuário já está em uso.' };
          } else if (backendMessage.toLowerCase().includes('cpf')) {
            erroFormatado = { campo: 'cpf', mensagem: backendMessage || 'Este CPF já está cadastrado.' };
          }

          return throwError(() => erroFormatado);
        })
    )
  }
}
