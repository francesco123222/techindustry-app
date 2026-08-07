import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { InterfaceComponent } from '../../site/user/register-component/interface-component';

@Injectable({
  providedIn: 'root',
})
export class ConsultComponentService {
  private http = inject(HttpClient);
  private readonly BASE_URL = 'http://localhost:8080/api';

  listar(): Observable<InterfaceComponent[]> {
    return this.http.get<InterfaceComponent[]>(`${this.BASE_URL}/componentes`);
  }

  buscar(nome: string): Observable<InterfaceComponent[]> {
    return this.http.get<InterfaceComponent[]>(`${this.BASE_URL}/componentes/buscar?nome=${nome}`);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.BASE_URL}/deletar/${id}`);
  }
}
