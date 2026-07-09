import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from "@angular/router";
import { AuthService } from '../../services/auth.service';
import { Router } from "@angular/router"
@Component({
  selector: 'app-home',
  imports: [MatButtonModule, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class HomeComponent {
  public authService = inject(AuthService);
  private router = inject(Router);

  executarEntradaDoUsuario() {
    this.authService.simulatedLoginAsUser();

    setTimeout(() => {
    this.router.navigate(['/cadastrar_componente'])
  }, 1000);
}

  executarEntradaDoAdmin() {
    this.authService.simulatedLoginAsAdmin();

    setTimeout(() => {
    this.router.navigate(['/lista_componentes'])
  }, 1000);
}

  logoutUsuario() {

    setTimeout(() => {
    this.authService.logout();
    this.router.navigate(['/']);
  }, 1000);
}
}

