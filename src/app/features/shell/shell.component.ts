import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';
import { Observable } from 'rxjs';

import { AuthService } from '@core/auth/services/auth.service';
import { SidebarComponent, SidebarItem } from '@shared/ui/sidebar/sidebar.component';
import { FotoPerfilService } from '@shared/services/foto-perfil.service';
import { PacienteService } from '@features/paciente/services/paciente.service';
import { MedicoService } from '@features/medico/services/medico.service';
import { AtendenteService } from '@features/atendente/services/atendente.service';

export type PerfilShell = 'paciente' | 'medico' | 'atendente';

interface ConfigPerfil {
  rotulo: string;
  itens: SidebarItem[];
}

const PERFIS: Record<PerfilShell, ConfigPerfil> = {
  paciente: {
    rotulo: 'Paciente',
    itens: [
      { label: 'Início', rota: '/paciente/dashboard' },
      { label: 'Agendar consulta', rota: '/paciente/agendar-consulta' },
      { label: 'Consultas anteriores', rota: '/paciente/consultas-anteriores' },
      { label: 'Configurações', rota: '/paciente/configuracoes' },
    ],
  },
  medico: {
    rotulo: 'Área médica',
    itens: [
      { label: 'Consultas do dia', rota: '/medico/dashboard' },
      { label: 'Configurações', rota: '/medico/configuracoes' },
    ],
  },
  atendente: {
    rotulo: 'Recepção',
    itens: [
      { label: 'Atendimentos', rota: '/atendente/home' },
      { label: 'Novo agendamento', rota: '/atendente/novo-agendamento' },
      { label: 'Configurações', rota: '/atendente/configuracoes' },
    ],
  },
};

interface PerfilBasico {
  nome: string;
  fotoUrl?: string | null;
  especialidade?: string;
  setor?: string;
}

/** Estrutura única dos 3 perfis: sidebar + conteúdo. O perfil vem de `data.perfil` na rota. */
@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [SidebarComponent, RouterOutlet],
  template: `
    <div class="shell">
      <app-sidebar
        [nome]="nome"
        [subtitulo]="subtitulo"
        [fotoUrl]="fotoUrl"
        [itens]="itens"
        (sair)="sair()"
      />
      <main class="conteudo" id="conteudo"><router-outlet /></main>
    </div>
  `,
})
export class ShellComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly fotos = inject(FotoPerfilService);
  private readonly pacientes = inject(PacienteService);
  private readonly medicos = inject(MedicoService);
  private readonly atendentes = inject(AtendenteService);

  private readonly perfil: PerfilShell = (this.route.snapshot.data['perfil'] as PerfilShell) ?? 'paciente';

  readonly itens = PERFIS[this.perfil].itens;
  nome = '';
  subtitulo = PERFIS[this.perfil].rotulo;
  fotoUrl: string | null | undefined = null;

  ngOnInit(): void {
    this.fotos.alterada$.subscribe((url) => (this.fotoUrl = url));

    const perfil$: Observable<PerfilBasico> =
      this.perfil === 'medico' ? this.medicos.obterMeuPerfil()
      : this.perfil === 'atendente' ? this.atendentes.obterMeuPerfil()
      : this.pacientes.obterMeuPerfil();

    perfil$.subscribe({
      next: (p) => {
        this.nome = p.nome;
        this.fotoUrl = p.fotoUrl;
        if (p.especialidade) this.subtitulo = p.especialidade;
        else if (p.setor) this.subtitulo = `Atendente · ${p.setor}`;
      },
    });
  }

  /** Encerra a sessão no servidor (cookie) e só então volta pro login. */
  sair(): void {
    const voltar = () => this.router.navigate(['/login']);
    this.auth.logout().subscribe({ next: voltar, error: voltar });
  }
}
