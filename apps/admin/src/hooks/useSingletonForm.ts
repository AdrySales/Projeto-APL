import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm, type FieldValues, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z } from 'zod';
import { api, errorMessage } from '../lib/api';
import { applyServerErrors } from '../components/form/serverErrors';
import { useToast } from '../components/ui/Toast';

interface SingletonOptions<TIn extends FieldValues, TOut> {
  queryKey: readonly unknown[];
  /** Mesma URL para GET e PUT. */
  url: string;
  schema: z.ZodType<TOut, TIn>;
  /** Converte a resposta da API nos valores do formulário (preenchendo campos ausentes). */
  prepare: (data: unknown) => TIn;
  successMessage: string;
}

/** Formulário de registro único (Configurações gerais, textos de cada aba do site). */
export function useSingletonForm<TIn extends FieldValues, TOut>({ queryKey, url, schema, prepare, successMessage }: SingletonOptions<TIn, TOut>) {
  const qc = useQueryClient();
  const toast = useToast();
  const query = useQuery({ queryKey, queryFn: ({ signal }) => api.get<unknown>(url, undefined, signal) });
  const form = useForm<TIn, unknown, TOut>({
    resolver: zodResolver(schema) as unknown as Resolver<TIn, unknown, TOut>,
    mode: 'onTouched',
  });
  const mutation = useMutation({
    mutationFn: (body: TOut) => api.put<unknown>(url, body),
    onSuccess: (data) => {
      if (data && typeof data === 'object') qc.setQueryData(queryKey, data);
      else void qc.invalidateQueries({ queryKey });
    },
  });

  const data = query.data;
  useEffect(() => {
    if (data !== undefined) form.reset(prepare(data));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const onSubmit = form.handleSubmit(
    async (values) => {
      try {
        const saved = await mutation.mutateAsync(values);
        // Se a API não devolver o conteúdo, mantém o que foi enviado como novo "salvo".
        if (!saved || typeof saved !== 'object') form.reset(form.getValues());
        toast.success(successMessage);
      } catch (err) {
        applyServerErrors(err, form.setError);
        toast.error(errorMessage(err));
      }
    },
    () => toast.error('Há campos com problemas. Verifique as mensagens em vermelho.'),
  );

  return { query, form, onSubmit, saving: mutation.isPending };
}
