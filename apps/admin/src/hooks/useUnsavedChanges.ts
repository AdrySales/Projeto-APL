import { useCallback, useEffect } from 'react';
import { useBlocker, type BlockerFunction } from 'react-router';

/** Estado de navegação que dispensa o aviso (ex.: redirecionar depois de salvar). */
export const SKIP_GUARD = { skipGuard: true } as const;

/**
 * Avisa antes de sair de um formulário com alterações não salvas:
 * - navegação interna (bloqueada pelo React Router, confirmada em diálogo);
 * - fechar/recarregar a aba (aviso nativo do navegador).
 */
export function useUnsavedChanges(when: boolean) {
  const shouldBlock = useCallback<BlockerFunction>(
    ({ currentLocation, nextLocation }) => {
      if (!when) return false;
      const state = nextLocation.state as { skipGuard?: boolean } | null;
      if (state?.skipGuard) return false;
      return currentLocation.pathname !== nextLocation.pathname || currentLocation.search !== nextLocation.search;
    },
    [when],
  );
  const blocker = useBlocker(shouldBlock);

  useEffect(() => {
    if (!when) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      // Necessário em alguns navegadores para exibir o aviso.
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [when]);

  return blocker;
}
