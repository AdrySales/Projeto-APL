import type { ReactNode } from 'react';
import { FormProvider, type FieldValues, type UseFormReturn } from 'react-hook-form';
import type { UseQueryResult } from '@tanstack/react-query';
import { errorMessage } from '../../lib/api';
import { Button } from '../ui/Button';
import { ErrorState } from '../ui/EmptyState';
import { LoadingBlock } from '../ui/Spinner';
import { FormAlert } from './FormAlert';
import { SaveBar } from './SaveBar';
import { UnsavedChangesGuard } from './UnsavedChangesGuard';

interface Props<TIn extends FieldValues, TOut> {
  query: UseQueryResult<unknown>;
  form: UseFormReturn<TIn, unknown, TOut>;
  onSubmit: () => void;
  saving: boolean;
  children: ReactNode;
}

/** Carregamento + formulário + barra de salvar para registros únicos. */
export function SingletonFormView<TIn extends FieldValues, TOut>({ query, form, onSubmit, saving, children }: Props<TIn, TOut>) {
  const { isDirty, isSubmitting } = form.formState;
  if (query.isPending) return <LoadingBlock />;
  if (query.isError) return <ErrorState message={errorMessage(query.error)} onRetry={() => void query.refetch()} />;
  return (
    <FormProvider {...form}>
      <form className="entity-form" onSubmit={onSubmit} noValidate>
        <FormAlert />
        {children}
        <SaveBar dirty={isDirty}>
          <Button type="submit" variant="primary" icon="check" loading={saving}>
            Salvar alterações
          </Button>
        </SaveBar>
      </form>
      <UnsavedChangesGuard when={isDirty && !isSubmitting && !saving} />
    </FormProvider>
  );
}
