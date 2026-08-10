import { ChangeDetectorRef, Component, DestroyRef, inject, OnDestroy, OnInit, } from '@angular/core';
import { inicializarMovimento } from './move.js';
import { AuthService } from '../../../services/auth.service';
import { OrderService } from '../../../services/order/order.service.js';
import { CommonModule } from '@angular/common';
import { FormsModule, FormControl, ReactiveFormsModule } from '@angular/forms';
import { combineLatest, debounceTime, distinctUntilChanged, switchMap, Subject, takeUntil } from 'rxjs';
import { comparar } from './compare-component.js';
import { ConsultComponentService } from '../../../services/consult_component/consult-component.service.js';
import { InterfaceComponent } from './../register-component/interface-component';

@Component({
  selector: 'app-buy-component',
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './buy-component.html',
  styleUrl: './buy-component.css',
})
export class BuyComponent implements OnInit, OnDestroy {
  campoBusca1 = new FormControl('');
  campoBusca2 = new FormControl('');
  resultados: InterfaceComponent[] = [];

  mostrarInput: boolean = false;
  private destruir$ = new Subject<void>();

  public authService = inject(AuthService);
  private orderService = inject(OrderService)
  private cdr = inject(ChangeDetectorRef);

  nomeBusca: string = '';
  componenteEncontrado: any[] = []
  carregando: boolean = false;
  textoComponente1: string = '';
  textoComponente2: string = '';
  mensagemErro: string = '';

  constructor(private consultComponentService: ConsultComponentService) {}

  compararComponente(): void {
    this.mostrarInput = !this.mostrarInput;
  }

  realizarComparacao(): void {
    const valor1 = this.campoBusca1.value || '';
    const valor2 = this.campoBusca2.value || '';

    this.carregando = true;
    this.mensagemErro = '';
    this.cdr.detectChanges();

    this.consultComponentService.comparar(valor1, valor2).pipe(
      takeUntil(this.destruir$)
    ).subscribe({
      next: (resultado) => {
        this.resultados = resultado;
        this.carregando = false;
        this.cdr.detectChanges();
      },
      error: (erro) => {
        console.error('Erro ao comparar no clique do botão:', erro);
        this.carregando = false;
        this.cdr.detectChanges();
      }
    });
  }

  ngOnInit(): void {
    combineLatest([
      this.campoBusca1.valueChanges,
      this.campoBusca2.valueChanges
    ]).pipe(
      debounceTime(300),
      distinctUntilChanged((anterior, atual) => {
        return anterior[0] === atual[0] && anterior[1] === atual[1];
      }),
      switchMap(([valor1, valor2]) => {
        return this.consultComponentService.comparar(valor1 || '', valor2 || '');
      })
    ).subscribe({
      next: (resultado) => {
        this.resultados = resultado;
        this.cdr.detectChanges();
      },
      error: (erro) => {
        console.error('Erro ao comparar campos:', erro);
      }
    })
  }

  ngOnDestroy(): void {
    this.destruir$.next();
    this.destruir$.complete();
  }

aoClicarContainer(event: MouseEvent): void {
  const alvo = event.target as HTMLElement;
  if (alvo.tagName === 'BUTTON') return;

  const container = event.currentTarget as HTMLElement;

  if (container) {
    inicializarMovimento(container, event);
  }
}

 listarTodos(): void {
  this.carregando = true;
  this.mensagemErro = '';
  this.nomeBusca = '';
  this.componenteEncontrado = [];
  this.cdr.detectChanges();

  this.consultComponentService.listar()
    .subscribe({
      next: (resultado) => {
        setTimeout(() => {
          this.componenteEncontrado = resultado.map(item => ({ ...item, quantidade: 0}));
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
          this.mensagemErro = 'Ocorreu um erro ao listar os componentes.'
          this.cdr.detectChanges();
        }, 0);
      }
    });
}

  removerTodos(): void {
    this.componenteEncontrado = [];
  }

  removerCarrinho(): void {

    this.componenteEncontrado.forEach(item => item.quantidade = 0);
    this.cdr.detectChanges();
  }

  buscarPorNome(): void {
    if (!this.nomeBusca.trim()) {
      this.mensagemErro = 'Por favor, digite o nome de um componente.';
      return;
    }

    this.carregando = true;
    this.mensagemErro = '';
    this.componenteEncontrado = [];
    this.cdr.detectChanges();

    this.consultComponentService.buscar(this.nomeBusca)
      .subscribe({
        next: (resultado) => {
          setTimeout(() => {
            this.componenteEncontrado = resultado.map(item => ({ ...item, quantidade: 0 }));
            this.carregando = false;
            this.cdr.detectChanges();
          }, 0)
        },
        error: (err) => {
          setTimeout(() => {
            this.carregando = false;

            this.componenteEncontrado = [];
            if (err.status === 404) {
              this.mensagemErro = `Nenhum componente encontrado com o nome "${this.nomeBusca}"`;
            } else {
              this.mensagemErro = 'Ocorreu um erro ao realizar a consulta de produtos no servidor.';
            }
            this.cdr.detectChanges();
          }, 0);
        }
      })
  }

  aumentarQtd(item: any): void {
    if (!item.quantidade) item.quantidade > 0;

    item.quantidade++;
  }

  diminuirQtd(item: any): void {
    if (item.quantidade && item.quantidade > 0) {
      item.quantidade--;
    } else {
      item.quantidade = 0;
    }
  }

  zerarAoFocar(item: any): void {
    if (item.quantidade === 0) {
      item.quantidade = null;
      this.cdr.detectChanges();
    }
  }

  restaurarZeroAoSair(item: any, event: Event): void {
    const inputElement = event.target as HTMLInputElement;

  // O setTimeout com 0 executa logo após o término do evento nativo do Angular
    setTimeout(() => {
      if (item.quantidade === null || item.quantidade === undefined || item.quantidade === '' || inputElement.value === '') {
        item.quantidade = 0;       // Garante o zero na variável
        inputElement.value = '0';  // Garante o zero visualmente no input
        this.cdr.detectChanges();   // Força a tela a redesenhar
      }
    }, 0);
}

  validarQuantidade(item: any, event: Event): void {
  const inputElement = event.target as HTMLInputElement;
  let valorDigitado = inputElement.value;

  if (valorDigitado === '' || valorDigitado === '-' || item.quantidade === null) {
    item.quantidade = null;
    inputElement.value = valorDigitado;
    this.cdr.detectChanges();
    return;
  }

  if (Number(valorDigitado) < 0) {
    item.quantidade = null;
    inputElement.value = '';
    this.cdr.detectChanges();
    return;
  }

  const numeroLimpo = Math.floor(Number(valorDigitado));

  if (isNaN(numeroLimpo)) {
    item.quantidade = null;
    inputElement.value = '';
  } else {
    item.quantidade = numeroLimpo;
    inputElement.value = numeroLimpo.toString();
  }

  this.cdr.detectChanges();
}

  comprar(item: any) : void {
    const qtdFinal = item.quantidade || 1;
    alert(`Sucesso! Você adicionou ${qtdFinal}x do item "${item.nome}" ao carrinho.`)
  }

  get totalGeral(): number {
    return this.componenteEncontrado.reduce((acumulador, item) => {
      const qtd = item.quantidade || 0;
      const preco = item.preco || 0;
      return acumulador + (preco * qtd);
    }, 0);
  }

  finalizarCompraCompleta() {

    console.log('ID usuário:', this.authService.idUsuarioAtual());

    const componentesParaComprar = this.componenteEncontrado.filter(i => i.quantidade > 0);

    if (componentesParaComprar.length === 0) {
      alert('Por favor, adicione pelo menos um item ao carrinho antes de finalizar a compra.');
      return;
    }

    const pedido = {
      idUsuario: this.authService.idUsuarioAtual(),
      itens: componentesParaComprar.map(item => ({
        idComponente: item.id,
        quantidade: item.quantidade
      }))
    };

    console.log('Pedido enviado:', pedido)

    const total = componentesParaComprar.reduce((soma, i ) => soma + i.quantidade, 0);
    const totalPreco = componentesParaComprar.reduce((acumulador, item) => acumulador + item.preco * item.quantidade, 0);
    const totalPrecoFormatado = totalPreco.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).replace(/\s/g, '');

    const resumoItens = componentesParaComprar
      .map(i => `-${i.nome} (Qtd: ${i.quantidade})`)
      .join('\n')


    alert(`Finalizando compra dos seguintes itens:\n\n${resumoItens}\n\nTotal de itens no carrinho: ${total}\n\nPreço total pago: ${totalPrecoFormatado}`);

    this.orderService.comprarPedido(pedido)
    .subscribe({
      next: resposta => {
        alert('Compra realizada!');
        this.removerCarrinho();
      },
      error: erro => {
        alert('Erro ao realizar compra');
        console.error(erro);
      }
    })
    //console.log('Dados enviados:', componentesParaComprar);
    }
  }

 //private router = inject(Router);
 //private platformId = inject(PLATFORM_ID);
