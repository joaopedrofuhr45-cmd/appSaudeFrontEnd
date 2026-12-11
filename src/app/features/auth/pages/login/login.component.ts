import { AfterViewInit, Component, NgZone, inject } from '@angular/core';
import { ThemeToggleComponent } from '@shared/ui/theme-toggle/theme-toggle.component';
import { Router, RouterLink } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { CommonModule } from '@angular/common';

import { AuthService } from '@core/auth/services/auth.service';
import { ButtonComponent } from '@shared/ui/button/button.component';
import { renderGoogleIdentityButton } from '@core/auth/services/google-identity';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, ButtonComponent, ThemeToggleComponent],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent implements AfterViewInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder);
  private readonly zone = inject(NgZone);

  loginForm: FormGroup = this.formBuilder.group({
    email: ['', [Validators.required, Validators.email]],
    senha: ['', Validators.required],
  });

  errorMessage: string | null = null;

  IsLoading = false;

  googleError: string | null = null;

  ngAfterViewInit(): void {
    void renderGoogleIdentityButton(document.getElementById('google-signin-button'), (credential) => this.entrarComGoogle(credential), this.zone)
      .catch(() => { this.googleError = 'Não foi possível carregar o acesso pelo Google.'; });
  }

  voltar(): void {
    this.router.navigate(['/']);
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.errorMessage = 'Informe um e-mail válido e sua senha';
      return;
    }

    this.IsLoading = true;
    this.errorMessage = null;

    const { email, senha } = this.loginForm.value;

    this.authService
      .login({
        email,
        senha,
      })
      .subscribe({
        next: () => {
          this.authService.me().subscribe({
            next: (me) => {
              const destino = this.destinoDashboard(me.role);
              this.IsLoading = false;
              if (!destino) {
                this.errorMessage = 'Seu perfil não possui uma área de acesso configurada.';
                return;
              }
              void this.router.navigate([destino]);
            },
            error: () => {
              this.IsLoading = false;
              this.errorMessage = 'Não foi possível identificar o perfil autenticado.';
            }
          });
        },
        error: (error) => {
          this.IsLoading = false;

          this.errorMessage =
            error.status === 401
              ? 'E-mail ou senha inválidos'
              : 'Erro ao fazer login, tente novamente';
        },
      });
  }

  private destinoDashboard(role: string): string | null {
    const destinos: Record<string, string> = {
      ATENDENTE: '/atendente/home',
      USUARIO: '/paciente/dashboard',
      MEDICO: '/medico/dashboard',
    };
    return destinos[role] ?? null;
  }

  private entrarComGoogle(credential: string): void {
    this.IsLoading = true;
    this.googleError = null;
    this.authService.loginWithGoogle(credential).subscribe({
      next: () => this.authService.me().subscribe({
        next: (me) => {
          const destino = this.destinoDashboard(me.role);
          this.IsLoading = false;
          if (!destino) {
            this.googleError = 'Seu perfil não possui uma área de acesso configurada.';
            return;
          }
          void this.router.navigate([destino]);
        },
        error: () => { this.IsLoading = false; this.googleError = 'Não foi possível identificar o perfil autenticado.'; },
      }),
      error: () => { this.IsLoading = false; this.googleError = 'Não foi possível entrar com Google. Tente novamente.'; },
    });
  }
}
