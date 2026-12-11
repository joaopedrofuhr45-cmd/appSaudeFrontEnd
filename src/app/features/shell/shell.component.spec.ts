import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { of, throwError } from 'rxjs';
import { ShellComponent } from './shell.component';
import { AuthService } from '@core/auth/services/auth.service';
import { PacienteService } from '@features/paciente/services/paciente.service';
import { MedicoService } from '@features/medico/services/medico.service';
import { AtendenteService } from '@features/atendente/services/atendente.service';

describe('ShellComponent', () => {
  let auth: jasmine.SpyObj<AuthService>;
  let router: Router;

  function criar(perfil: 'paciente' | 'medico' | 'atendente') {
    auth = jasmine.createSpyObj<AuthService>('AuthService', ['logout']);
    auth.logout.and.returnValue(of(undefined));
    const paciente = jasmine.createSpyObj<PacienteService>('PacienteService', ['obterMeuPerfil']);
    paciente.obterMeuPerfil.and.returnValue(of({ nome: 'Ana', fotoUrl: null } as any));
    const medico = jasmine.createSpyObj<MedicoService>('MedicoService', ['obterMeuPerfil']);
    medico.obterMeuPerfil.and.returnValue(of({ nome: 'Dra. Marina', especialidade: 'Cardiologia', fotoUrl: null } as any));
    const atendente = jasmine.createSpyObj<AtendenteService>('AtendenteService', ['obterMeuPerfil']);
    atendente.obterMeuPerfil.and.returnValue(of({ nome: 'Camila', setor: 'Recepção', fotoUrl: null } as any));

    TestBed.configureTestingModule({
      imports: [ShellComponent],
      providers: [
        provideRouter([]), provideHttpClient(), provideHttpClientTesting(),
        { provide: AuthService, useValue: auth },
        { provide: PacienteService, useValue: paciente },
        { provide: MedicoService, useValue: medico },
        { provide: AtendenteService, useValue: atendente },
        { provide: ActivatedRoute, useValue: { snapshot: { data: { perfil } } } },
      ],
    });
    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);
    const fixture = TestBed.createComponent(ShellComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('shows the patient menu and profile name', () => {
    const c = criar('paciente').componentInstance;
    expect(c.nome).toBe('Ana');
    expect(c.itens.map((i) => i.rota)).toContain('/paciente/agendar-consulta');
  });

  it('uses the specialty as subtitle for the doctor', () => {
    const c = criar('medico').componentInstance;
    expect(c.subtitulo).toBe('Cardiologia');
    expect(c.itens.map((i) => i.rota)).toContain('/medico/dashboard');
  });

  it('uses the sector as subtitle for the attendant', () => {
    const c = criar('atendente').componentInstance;
    expect(c.subtitulo).toBe('Atendente · Recepção');
    expect(c.itens.map((i) => i.rota)).toContain('/atendente/novo-agendamento');
  });

  it('calls the API logout and then goes to /login', () => {
    const c = criar('paciente').componentInstance;
    c.sair();
    expect(auth.logout).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('goes to /login even when the logout request fails', () => {
    const c = criar('paciente').componentInstance;
    auth.logout.and.returnValue(throwError(() => new Error('offline')));
    c.sair();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });
});
