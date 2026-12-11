import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-seletor-horario',
  standalone: true,
  template: `
    @if (!data) {
      <p class="aviso">Escolha a data para ver os horários.</p>
    } @else {
      @for (periodo of periodos; track periodo.nome) {
        <p class="periodo">{{ periodo.nome }}</p>
        <div class="slots">
          @for (h of periodo.horarios; track h) {
            <button type="button" class="slot" [class.ativo]="h === valor"
                    [disabled]="passado(h)" (click)="escolher.emit(h)">{{ h }}</button>
          }
        </div>
      }
    }
  `,
  styles: [`
    .aviso { margin: 0; font-size: 14px; color: var(--cor-texto-secundario); }
    .periodo { margin: 14px 0 8px; font-size: 14px; font-weight: 600; color: var(--cor-texto-secundario); }
    .periodo:first-child { margin-top: 0; }
    .slots { display: grid; grid-template-columns: repeat(auto-fill, minmax(76px, 1fr)); gap: 8px; }
    .slot { min-height: 44px; border: 1px solid var(--cor-borda-forte); border-radius: 10px; background: var(--cor-card); color: var(--cor-texto);
            font: inherit; font-size: 15px; cursor: pointer; }
    .slot:hover:not(:disabled) { border-color: var(--cor-primaria-media); }
    .slot.ativo { background: var(--cor-primaria); border-color: var(--cor-primaria); color: #fff; }
    .slot:disabled { opacity: .4; cursor: not-allowed; }
  `],
})
export class SeletorHorarioComponent {
  @Input() data = '';
  @Input() valor = '';
  @Output() escolher = new EventEmitter<string>();

  readonly periodos = [
    { nome: 'Manhã', horarios: this.gerar(8, 12) },
    { nome: 'Tarde', horarios: this.gerar(13, 18) },
  ];

  private gerar(inicio: number, fim: number): string[] {
    const lista: string[] = [];
    for (let h = inicio; h < fim; h++) {
      const hh = String(h).padStart(2, '0');
      lista.push(`${hh}:00`, `${hh}:30`);
    }
    return lista;
  }

  passado(hora: string): boolean {
    if (this.data !== new Date().toLocaleDateString('en-CA')) return false;
    const agora = new Date();
    const [h, m] = hora.split(':').map(Number);
    return h * 60 + m <= agora.getHours() * 60 + agora.getMinutes();
  }
}