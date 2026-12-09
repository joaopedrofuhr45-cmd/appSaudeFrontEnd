import { Routes } from '@angular/router';
import { TelaInicialComponent } from './features/landing/pages/tela-inicial/tela-inicial.component';
import { roleGuard } from './core/auth/guards/role.guard';

export const routes: Routes = [
  { path: '', component: TelaInicialComponent, pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/pages/login/login.component').then((m) => m.LoginComponent),
  },
  // Mantém links antigos funcionando sem exibir a tela de escolha de perfil.
  { path: 'menu-inicial', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login-paciente', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login-medico', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login-atendente', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'cadastro',
    loadComponent: () => import('./features/auth/pages/cadastro/cadastro.component').then((m) => m.CadastroPacienteComponent),
  },
  {
    path: 'atendente',
    canActivate: [roleGuard],
    data: { roles: ['ATENDENTE'] },
    loadChildren: () => import('./features/atendente/atendente.routes').then((m) => m.ATENDENTE_ROUTES),
  },
  {
    path: 'medico',
    canActivate: [roleGuard],
    data: { roles: ['MEDICO'] },
    loadChildren: () => import('./features/medico/medico.routes').then((m) => m.MEDICO_ROUTES),
  },
  {
    path: 'paciente',
    canActivate: [roleGuard],
    data: { roles: ['USUARIO'] },
    loadComponent: () => import('./features/paciente/layout/paciente-layout.component').then((m) => m.PacienteLayoutComponent),
    loadChildren: () => import('./features/paciente/paciente.routes').then((m) => m.PACIENTE_ROUTES),
  },
];
