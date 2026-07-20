import { Component, inject } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router, RouterLink } from "@angular/router";

@Component({
  selector: 'app-home-admin',
  imports: [RouterLink],
  templateUrl: './home-admin.html',
  styleUrl: './home-admin.css',
})
export class HomeAdmin {
  public authService = inject(AuthService);
  private router = inject(Router);

  executarEntradaDoAdmin() {
    this.authService.simulatedLoginAsAdmin();
  }

  logoutAdmin() {

    setTimeout(() => {
    this.authService.logout();
    this.router.navigate(['/admin'])
    }, 1000);
  }
}
