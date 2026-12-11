import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';

interface Dia {
  iso: string;
  semana: string;
  numero: string;
  hoje: boolean;
  bloqueado: boolean;
}

@Component({
  selector: 'app-seletor-dia',
  standalone: true,
  template: `
    <div class="topo">
      <button type="button" class="nav" aria-label="Semana anterior" (click)="mudarSemana(-1)">‹</button>
      <strong class="mes">{{ rotuloMes }}</strong>
      <button type="button" class="nav" aria-label="Próxima semana" (click)="mudarSemana(1)">›</button>
      <button type="button" class="hoje-btn" (click)="irParaHoje()">Hoje</button>
    </div>
    <div class="dias">
      @for (d of dias; track d.iso) {
        <button type="button" class="dia" [class.ativo]="d.iso === valor" [class.eh-hoje]="d.hoje"
                [disabled]="d.bloqueado" (click)="escolher.emit(d.iso)">
          <span class="semana">{{ d.semana }}</span>
          <span class="numero">{{ d.numero }}</span>
        </button>
      }
    </div>
  `,
  styles: [`
    :host { display: block; }
    .topo { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
    .mes { flex: 1; text-align: center; font-size: 15px; font-weight: 600; color: var(--cor-texto); }
    .mes::first-letter { text-transform: uppercase; }
    .nav { width: 40px; height: 40px; border: 1px solid var(--cor-borda-forte); border-radius: 10px; background: var(--cor-card);
           font-size: 20px; line-height: 1; color: var(--cor-texto-secundario); cursor: pointer; }
    .nav:hover { border-color: var(--cor-primaria-media); color: var(--cor-link); }
    .hoje-btn { height: 40px; padding: 0 16px; border: 1px solid var(--cor-borda-forte); border-radius: 10px; background: var(--cor-card);
                font: inherit; font-size: 14px; font-weight: 600; color: var(--cor-link); cursor: pointer; }
    .hoje-btn:hover { background: var(--cor-primaria-clara); }
    .dias { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 8px; }
    .dia { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; min-height: 64px;
           border: 1px solid var(--cor-borda-forte); border-radius: 12px; background: var(--cor-card); font: inherit; cursor: pointer; }
    .dia:hover:not(:disabled) { border-color: var(--cor-primaria-media); }
    .semana { font-size: 13px; font-weight: 500; text-transform: capitalize; color: var(--cor-texto-secundario); }
    .numero { font-size: 18px; font-weight: 650; color: var(--cor-texto); }
    .dia.eh-hoje .numero { color: var(--cor-link); }
    .dia.ativo { background: var(--cor-primaria); border-color: var(--cor-primaria); }
    .dia.ativo .semana, .dia.ativo .numero { color: #fff; }
    .dia:disabled { opacity: .4; cursor: not-allowed; }
    @media (max-width: 480px) { .dias { gap: 4px; } .dia { min-height: 58px; border-radius: 10px; } .numero { font-size: 16px; } }
  `],
})
export class SeletorDiaComponent implements OnChanges {
  @Input() valor = '';
  @Input() minimo = '';
  @Output() escolher = new EventEmitter<string>();

  inicioSemana = this.segunda(new Date());
  dias: Dia[] = [];
  rotuloMes = '';

  constructor() {
    this.montar();
  }

  ngOnChanges(): void {
    const base = this.parse(this.valor);
    if (base && !this.naSemanaAtual(base)) {
      this.inicioSemana = this.segunda(base);
    }
    this.montar();
  }

  mudarSemana(direcao: number): void {
    this.inicioSemana = this.somar(this.inicioSemana, direcao * 7);
    this.montar();
  }

  irParaHoje(): void {
    const hoje = new Date();
    this.inicioSemana = this.segunda(hoje);
    this.montar();
    const iso = this.iso(hoje);
    if (!this.minimo || iso >= this.minimo) this.escolher.emit(iso);
  }

  private montar(): void {
    const hojeIso = this.iso(new Date());
    this.dias = Array.from({ length: 7 }, (_, i) => {
      const d = this.somar(this.inicioSemana, i);
      const iso = this.iso(d);
      return {
        iso,
        semana: d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', ''),
        numero: String(d.getDate()),
        hoje: iso === hojeIso,
        bloqueado: !!this.minimo && iso < this.minimo,
      };
    });
    this.rotuloMes = this.somar(this.inicioSemana, 3)
      .toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  }

  private naSemanaAtual(d: Date): boolean {
    const iso = this.iso(d);
    return iso >= this.iso(this.inicioSemana) && iso <= this.iso(this.somar(this.inicioSemana, 6));
  }

  private segunda(d: Date): Date {
    const desvio = (d.getDay() + 6) % 7;
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() - desvio);
  }

  private somar(d: Date, dias: number): Date {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + dias);
  }

  private iso(d: Date): string {
    return d.toLocaleDateString('en-CA');
  }

  private parse(iso: string): Date | null {
    if (!iso) return null;
    const [a, m, d] = iso.split('-').map(Number);
    return new Date(a, m - 1, d);
  }
}