import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from './shared/ui/theme-toggle/theme.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'appSaudeFrontEnd';
  /** Instanciado cedo para aplicar o tema salvo antes da primeira tela. */
  private readonly theme = inject(ThemeService);
}
