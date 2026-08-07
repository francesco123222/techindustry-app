import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { InterfaceUserLogin } from '../../../site/user/login/interface-userlogin';
import { catchError, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class UserLoginService {
  private http = inject(HttpClient);
  private URL_API = 'http://localhost:8080/auth/login';

  logarUsuario(userData: InterfaceUserLogin) {
    return this.http.post(this.URL_API, userData).pipe(
      catchError((err: HttpErrorResponse) => {
        let erroFormatado = { tipo: 'desconhecido', mensagem: 'Ocorreu um erro no servidor. Tente mais tarde'};

        if (err.status === 403) {
          erroFormatado = {
            tipo: 'semPermissao',
            mensagem: 'Acesso negado. Esta área é restrita para usuários.'
          };
        } else if (err.status === 401 || err.status === 400) {
          erroFormatado = {
            tipo: 'loginInvalido',
            mensagem: 'Usuário ou senha inválidos.'
          }
        }

        return throwError(() => erroFormatado);
      })
    );
  }
}
