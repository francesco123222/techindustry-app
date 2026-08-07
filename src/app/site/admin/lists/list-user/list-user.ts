import { Component, OnInit, PLATFORM_ID, inject, ChangeDetectorRef } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { InterfaceUser } from './interface-user';
import { CommonModule } from '@angular/common';
import { ConsultUserService } from '../../../../services/consult_user/consult-user.service';

@Component({
  selector: 'app-list-user',
  imports: [CommonModule],
  templateUrl: './list-user.html',
  styleUrl: './list-user.css',
})
export class ListUser implements OnInit {
  usuarios: InterfaceUser[] = [];
  carregando: boolean = true;

  private consultUserSerivce = inject(ConsultUserService)
  private platformId = inject(PLATFORM_ID);
  private cdr = inject(ChangeDetectorRef);


  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {

      setTimeout(() => {
        this.listarUsuarios();
      }, 0);
    }
  }

  listarUsuarios(): void {
    this.carregando = true;

    this.consultUserSerivce.listar()
      .subscribe({
        next: (dados) => {
          this.usuarios = dados;
          this.carregando = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Erro ao buscar usuários:', err);
          this.carregando = false;
          this.cdr.detectChanges();
        }
      });
  }
}
