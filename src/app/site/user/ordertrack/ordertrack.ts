import { Component, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { Location, isPlatformBrowser } from '@angular/common';
import { InterfaceOrderTrack } from './interface-ordertrack';
// Importe seu service real aqui:
// import { OrderTrackService } from '../../services/order-track.service';

type ViewMode = 'MENU' | 'LIST_ACTIVE' | 'LIST_HISTORY' | 'DETAILS';

@Component({
  selector: 'app-order-track',
  templateUrl: './ordertrack.html',
  styleUrl: './ordertrack.css'
})
export class OrderTrackComponent implements OnInit {
  private location = inject(Location);
  private platformId = inject(PLATFORM_ID);
  // private orderService = inject(OrderTrackService);

  private readonly STORAGE_KEY = 'order_track_state';

  private readonly STATUS_FLOW: InterfaceOrderTrack['status'][] = [
    'PENDENTE',
    'EM_SEPARACAO',
    'EM_TRANSITO',
    'ENTREGUE'
  ];

  viewMode: ViewMode = 'MENU';
  previousListMode: 'LIST_ACTIVE' | 'LIST_HISTORY' = 'LIST_ACTIVE';
  orders: InterfaceOrderTrack[] = [];
  selectedOrder: InterfaceOrderTrack | null = null;
  isLoading = false;

  private get isBrowser(): boolean {
    return isPlatformBrowser(this.platformId)
  }

  ngOnInit(): void {
    this.restaurarEstado();
    this.carregarPedidosDoBanco();
  }

  private salvarEstado(): void {
    if (!this.isBrowser) return;

    const estado = {
      viewMode: this.viewMode,
      previousListMode: this.previousListMode,
      selectedOrderId: this.selectedOrder?.id ?? null
    };
    sessionStorage.setItem(this.STORAGE_KEY, JSON.stringify(estado))
  }

  private restaurarEstado(): void {
    if (!this.isBrowser) return;

    const salvo = sessionStorage.getItem(this.STORAGE_KEY);
    if (!salvo) return;

    try {
      const estado = JSON.parse(salvo);
      this.viewMode = estado.viewMode || 'MENU';
      this.previousListMode = estado.previousListMode || 'LIST_ACTIVE';
    } catch {
      this.viewMode = 'MENU';
    }
  }


  carregarPedidosDoBanco(): void {
    /* Conecte o seu Service aqui:
    this.isLoading = true;
    this.orderService.listarPedidos().subscribe({
      next: (dados) => {
        this.orders = dados;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erro ao buscar pedidos:', err);
        this.isLoading = false;
      }
    });
    */
  }

  get pedidosEmAndamento(): InterfaceOrderTrack[] {
    return this.orders.filter(o => o.status !== 'ENTREGUE' && o.status !== 'CANCELADO');
  }

  get pedidosHistorico(): InterfaceOrderTrack[] {
    return this.orders.filter(o => o.status === 'ENTREGUE' || o.status === 'CANCELADO');
  }

  get listaAtual(): InterfaceOrderTrack[] {
    return this.viewMode === 'LIST_HISTORY' ? this.pedidosHistorico : this.pedidosEmAndamento;
  }

  abrirPedidosEmAndamento(): void {
    this.previousListMode = 'LIST_ACTIVE';
    this.viewMode = 'LIST_ACTIVE';
    this.salvarEstado();
  }

  abrirHistorico(): void {
    this.previousListMode = 'LIST_HISTORY';
    this.viewMode = 'LIST_HISTORY';
    this.salvarEstado();
  }

  selecionarPedido(order: InterfaceOrderTrack): void {
    this.selectedOrder = order;
    this.viewMode = 'DETAILS';
    this.salvarEstado();
  }

  voltarParaMenu(): void {
    this.selectedOrder = null;
    this.viewMode = 'MENU';
    this.salvarEstado();
  }

  voltarParaLista(): void {
    this.selectedOrder = null;
    this.viewMode = this.previousListMode;
    this.salvarEstado();
  }

  voltarParaHome(): void {
    if (this.isBrowser) {
      sessionStorage.removeItem(this.STORAGE_KEY);
    }
    this.location.back();
  }

  get isCanceled(): boolean {
    return this.selectedOrder?.status === 'CANCELADO';
  }

  get currentStepIndex(): number {
    if (!this.selectedOrder || this.isCanceled) return -1;
    const idx = this.STATUS_FLOW.indexOf(this.selectedOrder.status);
    return idx === -1 ? 0 : idx;
  }

  get progressWidth(): string {
    if (this.isCanceled) return '100%';
    const percentages = ['0%', '33%', '66%', '100%'];
    return percentages[this.currentStepIndex];
  }

  getStatusLabel(status: InterfaceOrderTrack['status']): string {
    const labels: Record<InterfaceOrderTrack['status'], string> = {
      PENDENTE: 'Confirmado',
      EM_SEPARACAO: 'Em Separação',
      EM_TRANSITO: 'Em Trânsito',
      ENTREGUE: 'Entregue',
      CANCELADO: 'Cancelado'
    };
    return labels[status];
  }

  avancarEtapa(): void {
    if (!this.selectedOrder) return;
    const nextIndex = (this.currentStepIndex + 1) % this.STATUS_FLOW.length;
    const novoStatus = this.STATUS_FLOW[nextIndex];

    /* Conecte a atualização no seu Service aqui:
    this.orderService.atualizarStatus(this.selectedOrder.id, novoStatus).subscribe((atualizado) => {
      this.selectedOrder = atualizado;
      this.orders = this.orders.map(o => (o.id === atualizado.id ? atualizado : o));
    });
    */
  }
}
