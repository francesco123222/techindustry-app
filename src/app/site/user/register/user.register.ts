import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef, NgZone } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { cpfValido } from './cpf.validator';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth.service';
import { HttpClient } from '@angular/common/http';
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
  private platformId = inject(PLATFORM_ID);
  private cdr = inject(ChangeDetectorRef);
  private zone = inject(NgZone)

  form!: FormGroup;
  successMessage: string = '';
  usuarioDuplicadoMessage: string = '';
  cpfDuplicadoMessage: string = '';
  isSubmitting: boolean = false;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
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

  aplicarMascaraCpf(event: Event): void {
    const input = event.target as HTMLInputElement

    let valor = input.value.replace(/\D/g, '');

    if (valor.length > 11) {
      valor = valor.substring(0, 11)
    }

    if (valor.length > 9) {
      valor = valor.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');
    } else if (valor.length > 6) {
      valor = valor.replace(/^(\d{3})(\d{3})(\d{1,3})$/, '$1.$2.$3');
    } else if (valor.length > 3) {
      valor = valor.replace(/^(\d{3})(\d{1,3})$/, '$1.$2');
    }

    input.value = valor;
    this.form.get('cpf')?.setValue(valor, { emitEvent: false });
    }


  submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    this.usuarioDuplicadoMessage = '';
    this.cpfDuplicadoMessage = '';
    this.isSubmitting = true;
    this.cdr.detectChanges();

    const data = this.form.getRawValue() as InterfaceUserRegister
    const url = 'http://localhost:8080/api/cadastrar-usuario'
    const request = this.http.post(url, data);

      request.subscribe({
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
        error: (err) => {
          this.isSubmitting = false;
          const backendMessage = err.error?.message || '';

          if (backendMessage.toLowerCase().includes('nome') || backendMessage.toLowerCase().includes('usuario')) {
            this.form.get('usuario')?.setErrors({ cadastroInvalido: true })
            this.usuarioDuplicadoMessage = backendMessage || 'Este nome de usuário já está em uso.';
          } else if (backendMessage.toLowerCase().includes('cpf')) {
            this.form.get('cpf')?.setErrors({ cadastroInvalido: true})
            this.cpfDuplicadoMessage = backendMessage || 'Este CPF já está cadastrado.';
          } else {
            console.error('Erro desconhecido do servidor:', err);
          }

          this.cdr.detectChanges();
          console.log('Erro:', err.error)
        }
      });
  }
}
