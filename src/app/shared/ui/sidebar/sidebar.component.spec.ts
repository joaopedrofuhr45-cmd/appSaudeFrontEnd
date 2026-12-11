import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { SidebarComponent } from './sidebar.component';

describe('SidebarComponent', () => {
  let fixture: ComponentFixture<SidebarComponent>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    fixture = TestBed.createComponent(SidebarComponent);
  });

  it('renders the profile and menu links', () => {
    Object.assign(fixture.componentInstance, { nome: 'Ana', subtitulo: 'Paciente', itens: [{ label: 'Início', rota: '/paciente' }] });
    fixture.detectChanges();
    const aside: HTMLElement = fixture.nativeElement;
    expect(aside.textContent).toContain('Ana');
    expect(aside.textContent).toContain('Paciente');
    expect(aside.textContent).toContain('Início');
  });

  it('emits "sair" when the logout button is clicked', () => {
    let saiu = false;
    fixture.componentInstance.sair.subscribe(() => (saiu = true));
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('.sair') as HTMLButtonElement).click();
    expect(saiu).toBeTrue();
  });

  it('ignores the title when building the initials', () => {
    fixture.componentInstance.nome = 'Dra. Marina Alves';
    expect(fixture.componentInstance.iniciais).toBe('MA');
  });
});
