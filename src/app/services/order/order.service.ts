import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private http = inject(HttpClient)

  comprarPedido(request: any) {
    return this.http.post(
      'http://localhost:8080/pedidos/comprar-componente',
     request
    );
  }
}
