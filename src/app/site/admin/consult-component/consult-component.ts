import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { InterfaceComponent } from '../../user/register-component/interface-component';

@Component({
  selector: 'app-consult-component',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './consult-component.html',
  styleUrl: './consult-component.css',
})
export class ConsultComponent {
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);

  nomeBusca: string = '';
  componenteEncontrado: InterfaceComponent[] = [];
  carregando: boolean = false;
  mensagemErro: string = '';


  listarTodos(): void {
    this.carregando = true;
    this.mensagemErro = '';
    this.nomeBusca = '';
    this.componenteEncontrado = [];
    this.cdr.detectChanges();

    this.http.get<InterfaceComponent[]>(`http://localhost:8080/api/componentes`)
      .subscribe({
        next: (resultado) => {
          setTimeout(() => {
            this.componenteEncontrado = resultado;
            this.carregando = false;

            if (resultado.length === 0) {
              this.mensagemErro = 'Não há nenhum componente cadastrado no sistema'
            }

            this.cdr.detectChanges();
          }, 0);
        },
        error: (err) => {
          setTimeout(() => {
            this.carregando = false;
            this.componenteEncontrado = [];
            this.mensagemErro = 'Ocorreu um erro ao listar os componentes.';
            this.cdr.detectChanges();
          }, 0);
        }
      });
  }

  removerTodos(): void {
    this.componenteEncontrado = [];
  }

  buscarPorNome(): void {
    if (!this.nomeBusca.trim()) {
      this.mensagemErro = 'Por favor, digite o nome de um componente.';
      return;
    }

    this.carregando = true;
    this.mensagemErro = '';
    this.componenteEncontrado = [];
    this.cdr.detectChanges(); // Força o estado inicial de loading imediatamente

    this.http.get<InterfaceComponent[]>(`http://localhost:8080/api/componentes/buscar?nome=${this.nomeBusca}`)
      .subscribe({
        next: (resultado) => {
          // O setTimeout resolve o bug jogando a renderização do card para a próxima fila de tarefas,
          // eliminando a necessidade de clicar dentro e fora do input.
          setTimeout(() => {
            this.componenteEncontrado = resultado;
            this.carregando = false;
            this.cdr.detectChanges(); // Força o desenho do card na tela na mesma hora
          }, 0);
        },
        error: (err) => {
          setTimeout(() => {
            this.carregando = false;

            this.componenteEncontrado = [];
            if (err.status === 404) {
              this.mensagemErro = `Nenhum componente encontrado com o nome "${this.nomeBusca}".`;
            } else {
              this.mensagemErro = 'Ocorreu um erro ao realizar a consulta no servidor.';
            }
            this.cdr.detectChanges(); // Mostra o erro imediatamente
          }, 0);
        }
      });
  }

  editarComponente(item: InterfaceComponent): void {

    this.router.navigate(['/cadastrar_componente'], {
      state: { componenteParaEditar: item }
    })

    console.log('Editando:', item)
    alert(`Redirecionando para a página de edição do componente: ${item.nome}`)
  }

  excluirComponente(id: number | undefined): void {
    if (!id) {
      alert('Erro: ID do componente não encontrado.')
      return;
    }

    if (confirm('Tem certeza que deseja excluir este componente?')) {
      this.http.delete(`http://localhost:8080/api/deletar/${id}`).subscribe({
        next: () => {
          this.componenteEncontrado = this.componenteEncontrado.filter(c => c.id !== id);
          alert('Componente excluído com sucesso!');
          this.cdr.detectChanges();
        },
        error: (err) => {
          alert('Erro ao excluir componente. Verifique se ele está vinculado a outro registro')
          console.log(err);
        }
      });
    }
  }
}
