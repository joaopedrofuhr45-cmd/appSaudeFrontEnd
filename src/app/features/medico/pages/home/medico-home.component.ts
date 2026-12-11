import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { StatCardComponent } from '@shared/ui/stat-card/stat-card.component';

import { ConsultaRowComponent } from '@features/consulta/components/consulta-row/consulta-row.component';
import { StatusConsulta } from '@features/consulta/components/status-badge/status-badge.component';
import { Consulta } from '@features/consulta/models/consulta.model';
import { MedicoService } from '@features/medico/services/medico.service';

@Component({
  selector: 'app-medico-home',
  standalone: true,
  imports: [FormsModule, DatePipe, RouterLink, StatCardComponent, ConsultaRowComponent],
  templateUrl: './medico-home.component.html' })
export class MedicoHomeComponent implements OnInit {
  private readonly medicoService = inject(MedicoService);
  nome = 'Médico';
  subtitulo = 'Área médica';

  readonly hoje = new Date();
  readonly situacoes = [
    { valor: '', rotulo: 'Todas' },
    { valor: 'CONFIRMADO', rotulo: 'Confirmadas' },
    { valor: 'EM_ESPERA', rotulo: 'Em espera' },
    { valor: 'CONCLUIDO', rotulo: 'Finalizadas' },
    { valor: 'CANCELADO', rotulo: 'Canceladas' },
  ];

  consultas: Consulta[] = [];
  carregando = true;
  busca = '';
  situacao = '';

  ngOnInit(): void {
    this.medicoService.obterMeuPerfil().subscribe({ next: p => { this.nome = p.nome; this.subtitulo = p.especialidade; } });
    const hoje = new Date().toLocaleDateString('en-CA');

    this.medicoService.listarAgenda(hoje).subscribe({
      next: (dados) => {
        this.consultas = dados;
        this.carregando = false;
      },
      error: () => {
        this.carregando = false;
      },
    });
  }

  private get ativas(): Consulta[] {
    return this.consultas.filter((c) => ['AGENDADO', 'CONFIRMADO', 'EM_ESPERA'].includes(c.status));
  }

  get pendentes(): number { return this.ativas.length; }
  get finalizadas(): number { return this.consultas.filter((c) => c.status === 'CONCLUIDO').length; }

  /** Próxima consulta ainda por atender: a primeira que ainda não passou, ou a primeira da lista. */
  get proxima(): Consulta | undefined {
    const ordenadas = [...this.ativas].sort((a, b) => new Date(a.dataHora).getTime() - new Date(b.dataHora).getTime());
    return ordenadas.find((c) => new Date(c.dataHora) >= new Date()) ?? ordenadas[0];
  }

  get filtradas(): Consulta[] {
    const termo = this.busca.trim().toLocaleLowerCase('pt-BR');

    return this.consultas.filter((consulta) => {
      const pacienteOk = !termo ||
        consulta.nomePaciente.toLocaleLowerCase('pt-BR').includes(termo);
      const statusOk = !this.situacao || consulta.status === this.situacao;
      return pacienteOk && statusOk;
    });
  }

  statusParaBadge(status: Consulta['status']): StatusConsulta {
    return status.toLowerCase().replace('_', '-') as StatusConsulta;
  }

  statusTexto(status: Consulta['status']): string {
    return ({
      AGENDADO: 'Agendado',
      CONFIRMADO: 'Confirmado',
      EM_ESPERA: 'Em espera',
      CANCELADO: 'Cancelado',
      CONCLUIDO: 'Finalizado',
    })[status];
  }
}
