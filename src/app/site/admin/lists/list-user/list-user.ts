import { Component, OnInit, PLATFORM_ID, inject, ChangeDetectorRef } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { InterfaceUser } from './interface-user';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-list-user',
  imports: [CommonModule],
  templateUrl: './list-user.html',
  styleUrl: './list-user.css',
})
export class ListUser implements OnInit {
  usuarios: InterfaceUser[] = [];
  carregando: boolean = true;

  private platformId = inject(PLATFORM_ID);
  private cdr = inject(ChangeDetectorRef);

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {

      setTimeout(() => {
        this.listarUsuarios();
      }, 0);
    }
  }

  listarUsuarios(): void {
    this.carregando = true;

    this.http.get<InterfaceUser[]>('http://localhost:8080/api/usuarios')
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
