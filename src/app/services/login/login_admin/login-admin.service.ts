import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { InterfaceAdminlogin } from '../../../site/admin/login/interface-adminlogin';
import { catchError, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AdminLoginService {
  private http = inject(HttpClient);
  private URL_API = 'http://localhost:8080/auth/admin';

  logarAdmin(adminData: InterfaceAdminlogin) {
    return this.http.post(this.URL_API, adminData).pipe(
      catchError((err: HttpErrorResponse) => {
        let erroFormatado = { tipo: 'desconhecido', mensagem: 'Ocorreu um erro no servidor. Tente mais tarde'};

        if (err.status === 403) {
          erroFormatado = {
            tipo: 'semPermissao',
            mensagem: 'Acesso negado. Esta área é restrita para administradores.'
          };
        } else if (err.status === 401 || err.status === 400) {
          erroFormatado = {
            tipo: 'adminInvalido',
            mensagem: 'Usuário ou senha inválidos.'
          }
        }

        return throwError(() => erroFormatado);
      })
    )
  }

}

