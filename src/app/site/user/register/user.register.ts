import { MaskService } from './../../../services/mask_service/mask.service';
import { UserRegisterService } from '../../../services/register/register_user/register-user.service';
import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { cpfValido } from './cpf.validator';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth.service';
import { Router } from '@angular/router'
import { InterfaceUserRegister } from './interface-userregister';

@Component({
  selector: 'app-user.register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './user.register.html',
  styleUrl: './user.register.css',
})
export class UserRegister implements OnInit {
  authService = inject(AuthService);
  private userRegisterService = inject(UserRegisterService);
  private maskService = inject(MaskService)
  private cdr = inject(ChangeDetectorRef);

  form!: FormGroup;
  successMessage: string = '';
  usuarioDuplicadoMessage: string = '';
  cpfDuplicadoMessage: string = '';
  isSubmitting: boolean = false;

  constructor(
    private fb: FormBuilder,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      usuario: ['', [Validators.required, Validators.maxLength(40), Validators.pattern(/^(?!\d+$).+$/)]],
      cpf: ['', [Validators.required, cpfValido()]],
      senha: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(100)]]
    })

    this.form.valueChanges.subscribe(() => {
      if (this.usuarioDuplicadoMessage && this.cpfDuplicadoMessage) {
        this.usuarioDuplicadoMessage = '';
        this.cpfDuplicadoMessage = '';

        this.form.get('usuario')?.setErrors(null);
        this.form.get('cpf')?.setErrors(null);
        this.form.get('usuario')?.updateValueAndValidity({ emitEvent: false });
        this.form.get('cpf')?.updateValueAndValidity({ emitEvent: false});

        this.cdr.detectChanges();
      }
    })
  }

  maskServiceCpf(event: Event): void {
      this.maskService.aplicarMascaraCpf(event, this.form);
    }


  submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    this.usuarioDuplicadoMessage = '';
    this.cpfDuplicadoMessage = '';
    this.isSubmitting = true;
    this.cdr.detectChanges();

    const data = this.form.getRawValue() as InterfaceUserRegister;

       this.userRegisterService.registrarUsuario(data).subscribe({
        next: (res) => {
          console.log('Sucesso', res);

          this.isSubmitting = false;
          this.successMessage = 'Usuário cadastrado com sucesso!'
          this.form.reset();
          this.cdr.detectChanges();

          setTimeout(() => {
            this.router.navigate(['/']);
          }, 2000);
        },
        error: (errInvalid) => {
          this.isSubmitting = false;

          if (errInvalid.campo === 'usuario') {
            this.form.get('usuario')?.setErrors({ cadastroInvalido: true });
            this.usuarioDuplicadoMessage = errInvalid.mensagem;
          } else if (errInvalid.campo === 'cpf') {
            this.form.get('cpf')?.setErrors({ cadastroInvalido: true});
            this.cpfDuplicadoMessage = errInvalid.mensagem;
          } else {
            console.error('Erro desconhecido do servidor:', errInvalid);
          }

          this.cdr.detectChanges();
        }
      });
  }
}

//private platformId = inject(PLATFORM_ID);
//private zone = inject(NgZone)
