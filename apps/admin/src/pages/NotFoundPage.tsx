import { ButtonLink } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';

export function NotFoundPage() {
  return (
    <EmptyState
      icon="alert"
      title="Página não encontrada"
      action={
        <ButtonLink to="/" variant="primary" icon="dashboard">
          Voltar ao painel
        </ButtonLink>
      }
    >
      O endereço acessado não existe no Configurador.
    </EmptyState>
  );
}
