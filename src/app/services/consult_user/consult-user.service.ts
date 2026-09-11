import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { InterfaceUser } from '../../site/admin/lists/list-user/interface-user';

@Injectable({
  providedIn: 'root',
})
export class ConsultUserService {
  private http = inject(HttpClient);
  private readonly BASE_URL = 'http://localhost:8080/api/listar_usuarios';

  listar(): Observable<InterfaceUser[]> {
    return this.http.get<InterfaceUser[]>(`${this.BASE_URL}`)
  }
}
