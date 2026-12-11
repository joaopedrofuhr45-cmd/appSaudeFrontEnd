import { Component, Input, inject } from '@angular/core';
import { ThemeService } from './theme.service';

@Component({
  selector: 'app-theme-toggle',
  standalone: true,
  templateUrl: './theme-toggle.component.html',
  styleUrl: './theme-toggle.component.css',
})
export class ThemeToggleComponent {
  readonly theme = inject(ThemeService);
  /** Mostra o texto "Tema escuro/claro" ao lado do ícone. */
  @Input() comRotulo = false;
}
