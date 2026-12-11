import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PacienteService } from '@features/paciente/services/paciente.service';
import { ConsultaPaciente } from '@features/consulta/models/consulta.model';
import { StatusConsulta } from '@features/consulta/components/status-badge/status-badge.component';
import { StatCardComponent } from '@shared/ui/stat-card/stat-card.component';
import { ConsultaRowComponent } from '@features/consulta/components/consulta-row/consulta-row.component';


@Component({
  selector: 'app-paciente-home',
  standalone: true,
  imports: [CommonModule, StatCardComponent, ConsultaRowComponent, RouterLink],
  templateUrl: './paciente-home.component.html' })
export class PacienteHomeComponent implements OnInit {
  private readonly pacienteService = inject(PacienteService);

  consultas: ConsultaPaciente[] = [];
  carregando = true;
  erro = '';

  ngOnInit(): void {
    this.pacienteService.listarMinhasConsultas().subscribe({
      next: (dados) => {
        this.consultas = dados;
        this.carregando = false;
      },
      error: () => {
        this.erro = 'Não foi possível carregar suas consultas.';
        this.carregando = false;
      },
    });
  }

  get proximas(): ConsultaPaciente[] {
    const agora = new Date();

    return this.consultas
      .filter((c) => ['AGENDADO', 'CONFIRMADO', 'EM_ESPERA'].includes(c.status))
      .filter((c) => new Date(c.dataHora) >= agora)
      .sort((a, b) => new Date(a.dataHora).getTime() - new Date(b.dataHora).getTime());
  }

  get totalRealizadas(): number {
    return this.consultas.filter((c) => c.status === 'CONCLUIDO').length;
  }

  statusParaBadge(status: ConsultaPaciente['status']): StatusConsulta {
    return status.toLowerCase().replace('_', '-') as StatusConsulta;
  }

  detalhe(c: ConsultaPaciente): string {
    return [c.especialidade, new Date(c.dataHora).toLocaleDateString('pt-BR'), c.unidade || c.modalidade]
      .filter(Boolean)
      .join(' · ');
  }

  hora(c: ConsultaPaciente): string {
    return new Date(c.dataHora).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  statusTexto(status: ConsultaPaciente['status']): string {
    return ({
      AGENDADO: 'Agendada',
      CONFIRMADO: 'Confirmada',
      EM_ESPERA: 'Pendente',
      CANCELADO: 'Cancelada',
      CONCLUIDO: 'Concluída',
    })[status];
  }
}