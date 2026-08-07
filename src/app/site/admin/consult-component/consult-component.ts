import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { InterfaceComponent } from '../../user/register-component/interface-component';
import { ConsultComponentService } from '../../../services/consult_component/consult-component.service';

@Component({
  selector: 'app-consult-component',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './consult-component.html',
  styleUrl: './consult-component.css',
})
export class ConsultComponent {
  private consultComponenteService = inject(ConsultComponentService);
  private http = inject(HttpClient);
  private router = inject(Router);

  nomeBusca: string = '';
  componentesEncontrados = signal<InterfaceComponent[]>([]);
  carregando = signal<boolean>(false);
  mensagemErro = signal<string>('');

  listarTodos(): void {
    this.carregando.set(true);
    this.mensagemErro.set('');
    this.nomeBusca = '';
    this.componentesEncontrados.set([]);

    this.consultComponenteService.listar().subscribe({
      next: (resultado) => {
        this.componentesEncontrados.set(resultado);
        this.carregando.set(false);

        if (resultado.length === 0) {
          this.mensagemErro.set('Não há nenhum componente cadastrado no sistema');
        }
      },
      error: (err) => {
        this.carregando.set(false);
        this.componentesEncontrados.set([]);
        this.mensagemErro.set('Ocorreu um erro ao listar os componentes.');
      }
    });
  }

  removerTodos(): void {
    this.componentesEncontrados.set([]);
  }

  buscarPorNome(): void {
    if (!this.nomeBusca.trim()) {
      this.mensagemErro.set('Por favor, digite o nome de um componente.');
      return;
    }

    this.carregando.set(true);
    this.mensagemErro.set('');
    this.componentesEncontrados.set([]);

    this.consultComponenteService.buscar(this.nomeBusca).subscribe({
      next: (resultado) => {
        this.componentesEncontrados.set(resultado);
        this.carregando.set(false);
      },
      error: (err) => {
        this.carregando.set(false);
        this.componentesEncontrados.set([]);

        if (err.status === 404) {
          this.mensagemErro.set(`Nenhum componente encontrado com o nome "${this.nomeBusca}".`);
        } else {
          this.mensagemErro.set('Ocorreu um erro ao realizar a consulta no servidor.');
        }
      }
    });
  }

  editarComponente(item: InterfaceComponent): void {
    this.router.navigate(['/cadastrar_componente'], {
      state: { componenteParaEditar: item }
    });

    console.log('Editando:', item);
    alert(`Redirecionando para a página de edição do componente: ${item.nome}`);
  }

  excluirComponente(id: number | undefined): void {
    if (!id) {
      alert('Erro: ID do componente não encontrado.');
      return;
    }

    if (confirm('Tem certeza que deseja excluir este componente?')) {
      this.consultComponenteService.delete(id).subscribe({
        next: () => {
          this.componentesEncontrados.update(lista => lista.filter(c => c.id !== id));
          alert('Componente excluído com sucesso!');
        },
        error: (err) => {
          alert('Erro ao excluir componente. Verifique se ele está vinculado a outro registro');
          console.error(err);
        }
      });
    }
  }
}
