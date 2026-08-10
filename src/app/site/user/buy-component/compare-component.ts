import { InterfaceComponent } from "../register-component/interface-component";

export function comparar(
  componente: InterfaceComponent[],
  carregando: boolean = false,
): void {
  componente.length = 0;
  carregando = true;
}
