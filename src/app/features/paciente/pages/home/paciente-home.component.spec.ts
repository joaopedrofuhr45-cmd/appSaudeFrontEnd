import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { provideRouter } from '@angular/router';
import { PacienteHomeComponent } from './paciente-home.component';
import { PacienteService } from '@features/paciente/services/paciente.service';

describe('PacienteHomeComponent', () => {
  let fixture: ComponentFixture<PacienteHomeComponent>;
  let paciente: jasmine.SpyObj<PacienteService>;
  beforeEach(async () => {
    paciente = jasmine.createSpyObj<PacienteService>('PacienteService', ['listarMinhasConsultas']);
    paciente.listarMinhasConsultas.and.returnValue(of([]));
    await TestBed.configureTestingModule({ imports: [PacienteHomeComponent], providers: [provideRouter([]), { provide: PacienteService, useValue: paciente }] }).compileComponents();
    fixture = TestBed.createComponent(PacienteHomeComponent);
    fixture.detectChanges();
  });
  it('loads consultations', () => {
    expect(paciente.listarMinhasConsultas).toHaveBeenCalled();
    expect(fixture.componentInstance.carregando).toBeFalse();
  });
  it('derives upcoming and completed appointment summaries', () => {
    const future = new Date(Date.now() + 86400000).toISOString();
    fixture.componentInstance.consultas = [
      { dataHora: future, status: 'AGENDADO', especialidade: 'Cardiologia', unidade: 'Central', medico: 'Dra. Ana' },
      { dataHora: future, status: 'CONCLUIDO' },
      { dataHora: future, status: 'CANCELADO' }
    ] as any;
    expect(fixture.componentInstance.proximas.length).toBe(1);
    expect(fixture.componentInstance.totalRealizadas).toBe(1);
    expect(fixture.componentInstance.statusTexto('EM_ESPERA')).toBe('Pendente');
    expect(fixture.componentInstance.statusParaBadge('EM_ESPERA')).toBe('em-espera');
  });
  it('shows an error when consultations fail to load', () => {
    paciente.listarMinhasConsultas.and.returnValue(throwError(() => new Error('offline')));
    fixture.componentInstance.ngOnInit();
    expect(fixture.componentInstance.erro).toContain('Não foi possível');
    expect(fixture.componentInstance.carregando).toBeFalse();
  });
});
