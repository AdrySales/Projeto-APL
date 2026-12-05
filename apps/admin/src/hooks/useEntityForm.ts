import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useForm, type DefaultValues, type FieldValues, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z } from 'zod';
import type { CollectionName } from '@apl/shared';
import { errorMessage } from '../lib/api';
import { applyServerErrors } from '../components/form/serverErrors';
import { useToast } from '../components/ui/Toast';
import { useCollectionItem, useDeleteItem, useSaveItem, type WithId } from './useCollection';
import { SKIP_GUARD } from './useUnsavedChanges';

export interface EntityFormOptions<TIn extends FieldValues, TOut, TRecord extends WithId> {
  collection: CollectionName;
  /** undefined = criação. */
  id?: string;
  schema: z.ZodType<TOut, TIn>;
  /** Valores iniciais de um item novo. */
  empty: TIn;
  /** Converte o registro da API para os valores do formulário (padrão: o próprio registro). */
  fromRecord?: (record: TRecord) => TIn;
  /** Ajusta os dados validados antes do envio (padrão: os próprios dados). */
  toPayload?: (values: TOut) => unknown;
  /** Lista da coleção (para onde voltar depois de excluir). */
  listPath: string;
  editPath: (id: string) => string;
  messages: { created: string; saved: string; deleted: string };
}

/**
 * Tudo o que um formulário de item de coleção precisa:
 * carregar, validar (schema compartilhado), salvar, excluir, avisos e erros por campo.
 */
export function useEntityForm<TIn extends FieldValues, TOut, TRecord extends WithId>(opts: EntityFormOptions<TIn, TOut, TRecord>) {
  const { collection, id, schema, empty, fromRecord, toPayload, listPath, editPath, messages } = opts;
  const toast = useToast();
  const navigate = useNavigate();
  const item = useCollectionItem<TRecord>(collection, id);
  const save = useSaveItem<TRecord>(collection);
  const del = useDeleteItem(collection);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const toValues = (r: TRecord): TIn => (fromRecord ? fromRecord(r) : (r as unknown as TIn));

  const form = useForm<TIn, unknown, TOut>({
    resolver: zodResolver(schema) as unknown as Resolver<TIn, unknown, TOut>,
    defaultValues: empty as DefaultValues<TIn>,
    mode: 'onTouched',
  });

  // Preenche o formulário quando o item chega da API.
  const record = item.data;
  useEffect(() => {
    if (record) form.reset(toValues(record));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [record]);

  /** Gera o handler de envio; `patch` sobrescreve campos (ex.: status da notícia). */
  const submit = (patch?: Partial<TOut>) =>
    form.handleSubmit(
      async (values) => {
        const data = patch ? { ...values, ...patch } : values;
        try {
          const saved = await save.mutateAsync({ id, body: toPayload ? toPayload(data) : data });
          form.reset(toValues(saved));
          toast.success(id ? messages.saved : messages.created);
          if (!id) navigate(editPath(saved.id), { replace: true, state: SKIP_GUARD });
        } catch (err) {
          applyServerErrors(err, form.setError);
          toast.error(errorMessage(err));
        }
      },
      () => toast.error('Há campos com problemas. Verifique as mensagens em vermelho.'),
    );

  const remove = async () => {
    if (!id) return;
    try {
      await del.mutateAsync(id);
      setConfirmDelete(false);
      toast.success(messages.deleted);
      navigate(listPath, { state: SKIP_GUARD });
    } catch (err) {
      setConfirmDelete(false);
      toast.error(errorMessage(err));
    }
  };

  return {
    form,
    item,
    isNew: !id,
    submit,
    saving: save.isPending,
    remove,
    deleting: del.isPending,
    confirmDelete,
    setConfirmDelete,
  };
}
