import { keepPreviousData, useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { API, type Media, type MediaKind, type MediaUpdateInput, type MediaUsage, type Paginated } from '@apl/shared';
import { api } from '../lib/api';

export const mediaKeys = {
  lists: ['media', 'list'] as const,
  list: (params: MediaListParams) => ['media', 'list', params] as const,
  item: (id: string) => ['media', 'item', id] as const,
};

export interface MediaListParams {
  q?: string;
  /** Filtro por tipo (image | audio). */
  kind?: MediaKind;
  page?: number;
  pageSize?: number;
}

/** Guarda um objeto Media no cache (usado para pré-visualizações). */
export function seedMedia(qc: QueryClient, media: Media) {
  qc.setQueryData(mediaKeys.item(media.id), media);
}

export function useMediaList(params: MediaListParams) {
  return useQuery({
    queryKey: mediaKeys.list(params),
    queryFn: ({ signal }) => api.get<Paginated<Media>>(API.admin.media, { ...params }, signal),
    placeholderData: keepPreviousData,
  });
}

/** Imagem pelo id — normalmente já vem do cache (respostas expandidas). */
export function useMediaItem(id: string | null | undefined) {
  return useQuery({
    queryKey: mediaKeys.item(id ?? ''),
    queryFn: ({ signal }) => api.get<Media>(API.admin.mediaItem(id!), undefined, signal),
    enabled: Boolean(id),
    staleTime: Infinity,
  });
}

export function useUpdateMedia() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: MediaUpdateInput }) => api.put<Media>(API.admin.mediaItem(id), body),
    onSuccess: (media) => {
      seedMedia(qc, media);
      void qc.invalidateQueries({ queryKey: mediaKeys.lists });
    },
  });
}

export function useDeleteMedia() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, force }: { id: string; force?: boolean }) =>
      api.del(API.admin.mediaItem(id), force ? { force: 'true' } : undefined),
    onSuccess: (_d, { id }) => {
      qc.removeQueries({ queryKey: mediaKeys.item(id) });
      void qc.invalidateQueries({ queryKey: mediaKeys.lists });
      void qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function fetchMediaUsage(id: string) {
  return api.get<MediaUsage[]>(API.admin.mediaUsage(id));
}
