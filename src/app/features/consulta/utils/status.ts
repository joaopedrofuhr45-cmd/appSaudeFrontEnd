import { StatusConsulta } from '../components/status-badge/status-badge.component';

const TEXTOS: Record<string, string> = {
  AGENDADO: 'Agendada',
  CONFIRMADO: 'Confirmada',
  EM_ESPERA: 'Em espera',
  CANCELADO: 'Cancelada',
  CONCLUIDO: 'Concluída',
};

export function statusParaBadge(status: string): StatusConsulta {
  return status.toLowerCase().replace('_', '-') as StatusConsulta;
}

export function statusTexto(status: string): string {
  return TEXTOS[status] ?? status;
}
