import type { ReactNode } from 'react';
import { FormProvider, type FieldValues } from 'react-hook-form';
import type { useEntityForm } from '../../hooks/useEntityForm';
import type { WithId } from '../../hooks/useCollection';
import { errorMessage } from '../../lib/api';
import { Button } from '../ui/Button';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { ErrorState } from '../ui/EmptyState';
import { PageHeader, type Crumb } from '../ui/PageHeader';
import { LoadingBlock } from '../ui/Spinner';
import { FormAlert } from './FormAlert';
import { SaveBar } from './SaveBar';
import { UnsavedChangesGuard } from './UnsavedChangesGuard';

export type EntityForm<TIn extends FieldValues, TOut, TRecord extends WithId> = ReturnType<typeof useEntityForm<TIn, TOut, TRecord>>;

interface EntityFormPageProps<TIn extends FieldValues, TOut, TRecord extends WithId> {
  entity: EntityForm<TIn, TOut, TRecord>;
  title: ReactNode;
  description?: ReactNode;
  breadcrumbs?: Crumb[];
  headerActions?: ReactNode;
  /** Botões de salvar personalizados (padrão: "Salvar"). */
  saveActions?: ReactNode;
  deleteTitle: string;
  deleteText: ReactNode;
  children: ReactNode;
}

/** Estrutura comum das telas de criar/editar: cabeçalho, carregamento, formulário, barra de salvar, excluir. */
export function EntityFormPage<TIn extends FieldValues, TOut, TRecord extends WithId>({
  entity,
  title,
  description,
  breadcrumbs,
  headerActions,
  saveActions,
  deleteTitle,
  deleteText,
  children,
}: EntityFormPageProps<TIn, TOut, TRecord>) {
  const { form, item, isNew, submit, saving, remove, deleting, confirmDelete, setConfirmDelete } = entity;
  const { isDirty, isSubmitting } = form.formState;

  return (
    <>
      <PageHeader title={title} description={description} breadcrumbs={breadcrumbs} actions={headerActions} />
      {!isNew && item.isPending ? (
        <LoadingBlock />
      ) : !isNew && item.isError ? (
        <ErrorState message={errorMessage(item.error)} onRetry={() => void item.refetch()} />
      ) : (
        <FormProvider {...form}>
          <form className="entity-form" onSubmit={submit()} noValidate>
            <FormAlert />
            {children}
            <SaveBar dirty={isDirty}>
              {!isNew && (
                <Button variant="ghost" icon="trash" className="btn--danger-text" onClick={() => setConfirmDelete(true)}>
                  Excluir
                </Button>
              )}
              {saveActions ?? (
                <Button type="submit" variant="primary" icon="check" loading={saving}>
                  {isNew ? 'Criar' : 'Salvar alterações'}
                </Button>
              )}
            </SaveBar>
          </form>
        </FormProvider>
      )}
      <UnsavedChangesGuard when={isDirty && !isSubmitting && !saving} />
      <ConfirmDialog
        open={confirmDelete}
        title={deleteTitle}
        danger
        confirmLabel="Excluir definitivamente"
        loading={deleting}
        onConfirm={() => void remove()}
        onCancel={() => setConfirmDelete(false)}
      >
        {deleteText}
      </ConfirmDialog>
    </>
  );
}
