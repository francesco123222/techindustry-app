import { ChangeDetectorRef, Component, OnInit, afterNextRender } from '@angular/core';
import { InterfaceComponent } from '../../../user/register-component/interface-component';
import { CommonModule } from '@angular/common';
import { ConsultComponentService } from '../../../../services/consult_component/consult-component.service';

@Component({
  selector: 'app-list-component',
  imports: [CommonModule],
  templateUrl: './list-component.html',
  styleUrl: './list-component.css',
})
export class ListComponent {
  componentes: InterfaceComponent[] = [];
  carregando: boolean = true;

  constructor(
    private consultComponentService: ConsultComponentService,
    private cdr: ChangeDetectorRef
  ) {

  afterNextRender(() => {
    this.listarComponentes();
  });
}

  listarComponentes(): void {
    this.carregando = true;

    this.consultComponentService.listar()
      .subscribe({
        next: (dados) => {
          this.componentes = dados;

          setTimeout(() => {
            this.carregando = false;
            this.cdr.detectChanges();
          }, 0);
        },
        error: (err) => {
          console.error('Erro ao buscar componentes:', err);

          setTimeout(() => {
            this.carregando = false;
            this.cdr.detectChanges();
          }, 0)
        }
      });
  }
}
