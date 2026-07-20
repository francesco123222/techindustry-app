import { Component, OnInit, inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router'
import { InterfaceComponent } from './interface-component';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-register-component',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './register-component.html',
  styleUrl: './register-component.css',
})
export class RegisterComponent implements OnInit {
  authService = inject(AuthService);;
  private platformId = inject(PLATFORM_ID);
  private cdr = inject(ChangeDetectorRef);

  form!: FormGroup;
  successMessage: string = '';
  isEdicao: boolean = false;

  tiposPorArea: Record<string, string[]> = {
    'ELECTRONICO': ['Passivos', 'Semicondutores', 'Optoeletronicos', 'FontesEnergia'],
    'MECANICO': ['ElementosFixacao', 'ElementosTransmissao', 'ElementosApoio', 'Estruturais'],
    'ROBOTICA': ['Controladores', 'Atuadores', 'Sensores', 'DriversPotencia']
  }

  tiposFiltrados: string[] = [];

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      id: [null],
      nome: ['', [Validators.required, Validators.maxLength(50)]],
      areaComponent: [null, [Validators.required]],
      typeComponent: [{ value: null, disabled: true }, [Validators.required]],
      descricao: [null, [Validators.required, Validators.maxLength(150)]],
      preco: [null, [Validators.required, Validators.min(0),
        Validators.pattern(/^\d{1,8}(\.\d{1,2})?$/)]]
    });

    this.form.get('areaComponent')?.valueChanges.subscribe((areaSelecionada: string) => {
      this.atualizarFiltroTipo(areaSelecionada)
    });


    if (isPlatformBrowser(this.platformId)) {
      const dados = history.state?.['componenteParaEditar'];
      if (dados) {
        this.isEdicao = true;
        this.preencherFormulario(dados);
      }
    }
  }

  private atualizarFiltroTipo(area: string, manterValor: boolean = false) : void {
    const campoTipo = this.form.get('typeComponent');
    if (area && this.tiposPorArea[area]) {
      this.tiposFiltrados = this.tiposPorArea[area];
      campoTipo?.enable();
    } else {
      this.tiposFiltrados = [];
      campoTipo?.disable();
    }
    if (!manterValor) {
      campoTipo?.setValue(null);
    }
  }

  preencherFormulario(comp: InterfaceComponent): void {
    if (comp.areaComponent) {
      this.atualizarFiltroTipo(comp.areaComponent, true);
    }
    this.form.patchValue(comp)
  }

  cancelarEdicao(): void {
    const rotaRetorno = this.isEdicao? '/admin' : '/'
    this.router.navigate([rotaRetorno])
  }


  submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    const data = this.form.getRawValue() as InterfaceComponent;
    const url = this.isEdicao ? `http://localhost:8080/api/atualizar/${data.id}` : `http://localhost:8080/api/cadastrar_componente`;
    const request = this.http[this.isEdicao ? 'put' : 'post'](url, data);

      request.subscribe({
        next: (res) => {
          console.log('Sucesso', res);

          this.successMessage = this.isEdicao? 'Componente atualizado com sucesso!' : 'Componente registrado com sucesso.'

          const rotaRedirecionamento = this.isEdicao? '/admin' : '/';

          if (!this.isEdicao) {
            this.form.reset();
          }

          this.cdr.detectChanges();

          setTimeout(() => {
            this.router.navigate([rotaRedirecionamento]);
          }, 2000);
        },
        error: (err) => {
          console.log('Erro:', err.error);
        }
      });
  }
}

