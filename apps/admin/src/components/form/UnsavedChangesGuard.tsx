import { useUnsavedChanges } from '../../hooks/useUnsavedChanges';
import { ConfirmDialog } from '../ui/ConfirmDialog';

/** Pergunta antes de sair da página quando há alterações não salvas. */
export function UnsavedChangesGuard({ when }: { when: boolean }) {
  const blocker = useUnsavedChanges(when);
  return (
    <ConfirmDialog
      open={blocker.state === 'blocked'}
      title="Sair sem salvar?"
      confirmLabel="Sair sem salvar"
      cancelLabel="Continuar editando"
      danger
      confirmIcon="logout"
      onConfirm={() => blocker.proceed?.()}
      onCancel={() => blocker.reset?.()}
    >
      Você fez alterações que ainda não foram salvas. Se sair agora, elas serão perdidas.
    </ConfirmDialog>
  );
}
