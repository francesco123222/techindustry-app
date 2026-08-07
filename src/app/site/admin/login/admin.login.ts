import { ChangeDetectorRef, Component, PLATFORM_ID, inject, NgZone, OnInit } from '@angular/core';
import { AuthService } from '../../../services/auth.service';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AdminLoginService } from '../../../services/login/login_admin/login-admin.service';
import { InterfaceAdminlogin } from './interface-adminlogin';

@Component({
  selector: 'app-admin.login',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './admin.login.html',
  styleUrl: './admin.login.css',
})
export class AdminLogin implements OnInit {
  authService = inject(AuthService)
  private adminLoginService = inject(AdminLoginService)
  private platformId = inject(PLATFORM_ID)
  private cdr = inject(ChangeDetectorRef)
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
    this.form = this.fb.group ({
      usuario: ['', [Validators.required, Validators.maxLength(40), Validators.pattern(/^(?!\d+$).+$/)]],
      senha: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(100)]]
    });

    this.form.valueChanges.subscribe(() => {
      this.loginErrorMessage = '';

      this.form.get('usuario')?.setErrors(null);
      this.form.get('senha')?.setErrors(null);
      this.form.get('usuario')?.updateValueAndValidity({ emitEvent: false });
      this.form.get('senha')?.updateValueAndValidity({ emitEvent: false });

      this.cdr.detectChanges();
    })
    }


    submit() {
      this.form.markAllAsTouched();
      if (this.form.invalid) return;

      this.loginErrorMessage = '';
      this.successMessage = '';
      this.isSubmitting = true;
      this.cdr.detectChanges();

      const data = this.form.getRawValue() as InterfaceAdminlogin

      this.adminLoginService.logarAdmin(data).subscribe({
        next: (res : any) => {
          console.log('Sucesso', res);

          if(res.token) {
            localStorage.setItem('token', res.token);
          }

          this.authService.setUsuario(res.usuario + "!")

          this.authService.simulatedLoginAsAdmin();

          this.isSubmitting = false;
          this.successMessage = 'Admnistrador logado com sucesso!'
          this.form.reset();
          this.cdr.detectChanges();

          setTimeout(() => {
            this.router.navigate(['/admin']);
          }, 2000)
        },
        error: (errInvalid) => {
          this.zone.run(() => {
            this.isSubmitting = false;
            this.loginErrorMessage = errInvalid.mensagem;

            if (errInvalid.tipo === 'semPermissao') {
              this.form.get('usuario')?.setErrors({ semPermissao: true });
            } else if (errInvalid.tipo === 'adminInvalido') {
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
