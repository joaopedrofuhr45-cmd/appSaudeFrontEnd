import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { provideRouter } from '@angular/router';
import { ConfiguracoesAtendenteComponent } from './configuracoes-atendente.component';
import { AtendenteService } from '@features/atendente/services/atendente.service';

describe('ConfiguracoesAtendenteComponent', () => {
  let fixture: ComponentFixture<ConfiguracoesAtendenteComponent>;
  let service: jasmine.SpyObj<AtendenteService>;
  beforeEach(async () => {
    service = jasmine.createSpyObj<AtendenteService>('AtendenteService', ['obterMeuPerfil', 'atualizarPerfil', 'alterarSenha']);
    service.obterMeuPerfil.and.returnValue(of({ nome: 'Ana', email: 'ana@example.com', telefone: '11999990000', setor: 'Recepção' }));
    service.atualizarPerfil.and.returnValue(of({ nome: 'Ana', email: 'ana@example.com', telefone: '11999990000', setor: 'Recepção' }));
    service.alterarSenha.and.returnValue(of(void 0));
    await TestBed.configureTestingModule({ imports: [ConfiguracoesAtendenteComponent], providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting(), { provide: AtendenteService, useValue: service }] }).compileComponents();
    fixture = TestBed.createComponent(ConfiguracoesAtendenteComponent);
    fixture.detectChanges();
  });
  it('loads profile values and saves them', () => {
    expect(fixture.componentInstance.nome).toBe('Ana');
    expect(fixture.componentInstance.setor).toBe('Recepção');
    fixture.componentInstance.salvarDados();
    expect(service.atualizarPerfil).toHaveBeenCalled();
    expect(fixture.componentInstance.mensagem).toContain('sucesso');
  });
  it('changes the password and reports success', () => {
    fixture.componentInstance.salvarSenha('new-password1');
    expect(service.alterarSenha).toHaveBeenCalledWith({ novaSenha: 'new-password1' });
    expect(fixture.componentInstance.salvandoSenha).toBeFalse();
    expect(fixture.componentInstance.mensagem).toContain('Senha atualizada');
  });
  it('shows the API error when the password change fails', () => {
    service.alterarSenha.and.returnValue(throwError(() => ({ error: { message: 'Senha fraca' } })));
    fixture.componentInstance.salvarSenha('new-password1');
    expect(fixture.componentInstance.erroSenha).toBe('Senha fraca');
  });
});
