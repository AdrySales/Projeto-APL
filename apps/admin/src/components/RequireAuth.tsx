import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useMe } from '../hooks/useAuth';
import { errorMessage } from '../lib/api';
import { ErrorState } from './ui/EmptyState';
import { LoadingBlock } from './ui/Spinner';

/** Só mostra o conteúdo para quem está logado; caso contrário, vai para /login. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const me = useMe();
  const location = useLocation();

  if (me.isPending) {
    return (
      <div className="fullscreen-center">
        <LoadingBlock label="Verificando sua sessão…" />
      </div>
    );
  }
  if (me.isError) {
    return (
      <div className="fullscreen-center">
        <ErrorState message={errorMessage(me.error)} onRetry={() => void me.refetch()} />
      </div>
    );
  }
  if (!me.data) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  return <>{children}</>;
}
