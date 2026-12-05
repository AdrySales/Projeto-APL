import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { API, type CollectionName } from '@apl/shared';
import { api } from '../lib/api';

/** Chaves de cache das coleções. */
export const collectionKeys = {
  all: (name: CollectionName) => ['collection', name] as const,
  list: (name: CollectionName, params?: object) => ['collection', name, 'list', params ?? {}] as const,
  item: (name: CollectionName, id: string) => ['collection', name, 'item', id] as const,
};

/** Itens com id (todas as coleções). */
export interface WithId {
  id: string;
}

/** Lista completa de uma coleção (members, presidents, boards, insignias, timeline). */
export function useCollectionList<T extends WithId>(name: CollectionName) {
  return useQuery({
    queryKey: collectionKeys.list(name),
    queryFn: ({ signal }) => api.get<T[]>(API.admin.collection(name), undefined, signal),
  });
}

/** Um item (desabilitado quando id é indefinido, ex.: formulário de criação). */
export function useCollectionItem<T extends WithId>(name: CollectionName, id: string | undefined) {
  return useQuery({
    queryKey: collectionKeys.item(name, id ?? ''),
    queryFn: ({ signal }) => api.get<T>(API.admin.collectionItem(name, id!), undefined, signal),
    enabled: Boolean(id),
  });
}

/** Cria (sem id) ou atualiza (com id) um item. */
export function useSaveItem<T extends WithId>(name: CollectionName) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id?: string; body: unknown }) =>
      id ? api.put<T>(API.admin.collectionItem(name, id), body) : api.post<T>(API.admin.collection(name), body),
    onSuccess: (item) => {
      qc.setQueryData(collectionKeys.item(name, item.id), item);
      // Outras entradas podem ter mudado (ex.: "atual" desmarca os demais).
      void qc.invalidateQueries({ queryKey: ['collection', name, 'list'] });
      void qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useDeleteItem(name: CollectionName) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.del(API.admin.collectionItem(name, id)),
    onSuccess: (_data, id) => {
      qc.removeQueries({ queryKey: collectionKeys.item(name, id) });
      void qc.invalidateQueries({ queryKey: ['collection', name, 'list'] });
      void qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

/** Salva a nova ordem; atualiza o cache imediatamente e desfaz em caso de erro. */
export function useReorder<T extends WithId>(name: CollectionName) {
  const qc = useQueryClient();
  const key = collectionKeys.list(name);
  return useMutation({
    mutationFn: (ids: string[]) => api.put<{ ok: true }>(API.admin.collectionReorder(name), { ids }),
    onMutate: async (ids) => {
      await qc.cancelQueries({ queryKey: key });
      const previous = qc.getQueryData<T[]>(key);
      if (previous) {
        const byId = new Map(previous.map((i) => [i.id, i]));
        qc.setQueryData<T[]>(key, ids.map((id) => byId.get(id)).filter((i): i is T => Boolean(i)));
      }
      return { previous };
    },
    onError: (_err, _ids, ctx) => {
      if (ctx?.previous) qc.setQueryData(key, ctx.previous);
    },
    onSettled: () => void qc.invalidateQueries({ queryKey: key }),
  });
}
