import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { SeletorDiaComponent } from '@features/consulta/components/seletor-dia/seletor-dia.component';
import { ConsultaService } from '@features/consulta/services/consulta.service';
import { MedicoOpcao } from '@features/consulta/models/consulta.model';
import { SeletorHorarioComponent } from '@features/consulta/components/seletor-horario/seletor-de-horario.component';

@Component({
  selector: 'app-agendar-consulta',
  standalone: true,
  imports: [ReactiveFormsModule, SeletorDiaComponent, SeletorHorarioComponent ],
  templateUrl: './agendar-consulta.component.html' })
export class AgendarConsultaComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly consultaService = inject(ConsultaService);

  readonly hoje = new Date().toLocaleDateString('en-CA');

  especialidades: string[] = [];
  medicos: MedicoOpcao[] = [];
  enviando = false;
  carregandoOpcoes = true;
  mensagem = '';

  readonly formulario = this.fb.group({
    especialidade: ['', Validators.required],
    medico: [null as number | null, Validators.required],
    data: ['', Validators.required],
    horario: ['', Validators.required],
    observacao: [''],
  });

  get medicoSelecionado(): string {
    const id = this.formulario.controls.medico.value;
    return this.medicos.find((m) => m.id === id)?.nome ?? '';
  }

  get dataFormatada(): string {
    const data = this.formulario.controls.data.value;
    if (!data) return '';
    const [ano, mes, dia] = data.split('-').map(Number);
    return new Date(ano, mes - 1, dia).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });
  }

  ngOnInit(): void {
    this.consultaService
      .listarEspecialidades()
      .pipe(finalize(() => (this.carregandoOpcoes = false)))
      .subscribe({
        next: (d) => {
          this.especialidades = d;
          if (d.length) {
            this.formulario.controls.especialidade.setValue(d[0]);
            this.carregarMedicos();
          }
        },
        error: () => (this.mensagem = 'Não foi possível carregar as especialidades.'),
      });
  }

  carregarMedicos(): void {
    const especialidade = this.formulario.controls.especialidade.value;
    this.formulario.controls.medico.setValue(null);

    if (!especialidade) {
      this.medicos = [];
      return;
    }

    this.consultaService.listarMedicos(especialidade).subscribe({
      next: (d) => (this.medicos = d),
      error: () => (this.mensagem = 'Não foi possível carregar os médicos disponíveis.'),
    });
  }

  escolherDia(iso: string): void {
    this.formulario.controls.data.setValue(iso);
    this.formulario.controls.horario.reset('');
  }

  solicitar(): void {
    this.mensagem = '';
    this.formulario.markAllAsTouched();

    if (this.formulario.invalid) {
      this.mensagem = 'Preencha a especialidade, o médico, a data e o horário.';
      return;
    }

    const d = this.formulario.getRawValue();
    this.enviando = true;

    this.consultaService
      .agendar({
        medicoId: d.medico!,
        tipoConsulta: d.especialidade!,
        dataHora: `${d.data}T${d.horario}:00`,
        observacao: d.observacao || '',
      })
      .pipe(finalize(() => (this.enviando = false)))
      .subscribe({
        next: () => {
          this.mensagem = 'Solicitação de consulta enviada.';
          this.formulario.reset();
        },
        error: () => (this.mensagem = 'Não foi possível solicitar a consulta. Tente novamente.'),
      });
  }
}