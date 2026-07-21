import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef, NgZone } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth.service';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router'
import { InterfaceUserLogin } from './interface-userlogin';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './user.login.html',
  styleUrl: './user.login.css',
})
export class UserLogin implements OnInit {
  authService = inject(AuthService);
  private platformId = inject(PLATFORM_ID);
  private cdr = inject(ChangeDetectorRef);
  private zone = inject(NgZone);

  form!: FormGroup;
  successMessage: string = '';
  loginErrorMessage: string = '';
  isSubmitting: boolean = false;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      usuario: ['', [Validators.required, Validators.maxLength(40), Validators.pattern(/^(?!\d+$).+$/)]],
      senha: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(100)]]
    });

    this.form.valueChanges.subscribe(() => {
      if (this.loginErrorMessage) {
        this.loginErrorMessage = '';

        this.form.get('usuario')?.setErrors(null);
        this.form.get('senha')?.setErrors(null);
        this.form.get('usuario')?.updateValueAndValidity({ emitEvent: false });
        this.form.get('senha')?.updateValueAndValidity({ emitEvent: false });

        this.cdr.detectChanges();
      }
    })
  }


  submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    this.loginErrorMessage = '';
    this.successMessage = '';
    this.isSubmitting = true;
    this.cdr.detectChanges();

    const data = this.form.getRawValue() as InterfaceUserLogin
    const url = 'http://localhost:8080/auth/login'
    const request = this.http.post(url, data);

      request.subscribe({
        next: (res : any) => {
          console.log('Sucesso', res);

          if(res.token) {
            localStorage.setItem('token', res.token);
          }

          this.authService.setUsuario(res.usuario + "!");

          this.authService.simulatedLoginAsUser();

          this.isSubmitting = false;
          this.successMessage = 'Usuário logado com sucesso!'
          this.form.reset();
          this.cdr.detectChanges();

          setTimeout(() => {
            this.router.navigate(['/']);
          }, 2000);
        },
        error: (err) => {
          this.zone.run(() => {
            this.isSubmitting = false;

            if (err.status === 403) {
              this.loginErrorMessage = 'Acesso negado. Esta área é restrita para usuários.';

              this.form.get('usuario')?.setErrors({ semPermissao: true});
            } else if (err.status === 401 || err.status === 400) {
              this.loginErrorMessage = 'Usuário ou senha inválidos.';

              this.form.get('usuario')?.setErrors({ loginInvalido: true });
              this.form.get('senha')?.setErrors({ loginInvalido: true });
            } else {
              this.loginErrorMessage = 'Ocorreu um erro no servidor. Tente mais tarde.';
            }

            this.cdr.detectChanges();
            console.log('Erro:', err.error);
        });
        }
      });
  }
}

