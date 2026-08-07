import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { InterfaceComponent } from '../../../site/user/register-component/interface-component';

@Injectable({
  providedIn: 'root',
})
export class RegisterComponentService {
  private http = inject(HttpClient);
  private readonly API_URL = 'http://localhost:8080/api';

  readonly tiposPorArea: Record<string, string[]> = {
    'ELECTRONICO': ['Passivos', 'Semicondutores', 'Optoeletronicos', 'FontesEnergia'],
    'MECANICO': ['ElementosFixacao', 'ElementosTransmissao', 'ElementosApoio', 'Estruturais'],
    'ROBOTICA': ['Controladores', 'Atuadores', 'Sensores', 'DriversPotencia']
  };

  cadastrar(componente: InterfaceComponent) {
    return this.http.post(`${this.API_URL}/cadastrar_componente`, componente);
  }

  atualizar(componente: InterfaceComponent) {
    return this.http.put(`${this.API_URL}/atualizar/${componente.id}`, componente);
  }
}
