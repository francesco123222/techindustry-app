import { HttpErrorResponse, HttpInterceptorFn } from "@angular/common/http";
import { catchError, throwError } from "rxjs";

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      console.log('--- INTERCEPTOR GLOBAL CAPTUROU UM ERRO ---');

      if (error.status === 0) {
        alert('O servidor está offline ou inacessível.');
      } else if(error.status === 500) {
        alert('Erro interno no servidor. Tente mais tarde.');
    }

      return throwError(() => error);
    })
  );
};
