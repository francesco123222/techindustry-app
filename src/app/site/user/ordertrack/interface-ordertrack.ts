export interface InterfaceOrderTrack {
  id: number;
  numeroPedido: string;
  titulo: string;
  descricao?: string;
  status: 'PENDENTE' | 'EM_SEPARACAO' | 'EM_TRANSITO' | 'ENTREGUE' | 'CANCELADO';
  prioridade: 'BAIXA' | 'MEDIA' | 'ALTA' | 'URGENTE';
  idSolicitante: number;
  nomeSolicitante: string;
  atribuidoPorNome?: string;
  codigoRastreio?: string;
  criadoEm: string;
  atualizadoEm: string;
  entregaEstimada?: string;
  entregaEm?: string;
  notas?: string;
}
