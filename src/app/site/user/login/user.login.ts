import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef, NgZone } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth.service';
import { Router } from '@angular/router'
import { InterfaceUserLogin } from './interface-userlogin';
import { UserLoginService } from '../../../services/login/login_user/login-user.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './user.login.html',
  styleUrl: './user.login.css',
})
export class UserLogin implements OnInit {
  authService = inject(AuthService);
  private userLoginService = inject(UserLoginService);
  private platformId = inject(PLATFORM_ID);
  private cdr = inject(ChangeDetectorRef);
  private zone = inject(NgZone);

  form!: FormGroup;
  successMessage: string = '';
  loginErrorMessage: string = '';
  isSubmitting: boolean = false;

  constructor(
    private fb: FormBuilder,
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

    const data = this.form.getRawValue() as InterfaceUserLogin;

      this.userLoginService.logarUsuario(data).subscribe({
        next: (res : any) => {
          console.log('Sucesso', res);

          if (res.token) {
            this.authService.salvarToken(res.token);
          }

          this.authService.setIdUsuario(res.id);

          this.authService.setUsuario(res.usuario);

          this.authService.simulatedLoginAsUser();

          this.isSubmitting = false;
          this.successMessage = 'Usuário logado com sucesso!'
          this.form.reset();
          this.cdr.detectChanges();

          setTimeout(() => {
            this.router.navigate(['/']);
          }, 2000);
        },
        error: (errInvalid) => {
          this.zone.run(() => {
            this.isSubmitting = false;
            this.loginErrorMessage = errInvalid.mensagem;

            if (errInvalid.tipo === 'semPermissao') {
              this.form.get('usuario')?.setErrors({ semPermissao: true});
            } else if (errInvalid.tipo === 'loginInvalido') {
              this.form.get('usuario')?.setErrors({ loginInvalido: true });
              this.form.get('senha')?.setErrors({ loginInvalido: true });
            }

            this.cdr.detectChanges();
            console.log('Erro tratado:', errInvalid);
        });
        }
      });
  }
}

