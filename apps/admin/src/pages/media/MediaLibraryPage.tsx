import { useEffect, useState } from 'react';
import type { Media, MediaKind } from '@apl/shared';
import { useMediaList } from '../../hooks/useMedia';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { errorMessage } from '../../lib/api';
import { mediaKind } from '../../lib/upload';
import { MediaGrid } from '../../components/media/MediaGrid';
import { UploadDropzone } from '../../components/media/UploadDropzone';
import { EmptyState, ErrorState } from '../../components/ui/EmptyState';
import { Icon } from '../../components/ui/Icon';
import { PageHeader } from '../../components/ui/PageHeader';
import { Pagination } from '../../components/ui/Pagination';
import { LoadingBlock } from '../../components/ui/Spinner';
import { MediaDetailsModal } from './MediaDetailsModal';

const PAGE_SIZE = 30;
type KindFilter = MediaKind | 'all';

const isMissingAlt = (m: Media) => mediaKind(m) === 'image' && !m.alt.trim();

export function MediaLibraryPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [kind, setKind] = useState<KindFilter>('all');
  const [missingAltFilter, setOnlyMissingAlt] = useState(false);
  const [open, setOpen] = useState<Media | null>(null);
  const q = useDebouncedValue(search.trim());
  useEffect(() => setPage(1), [q, kind]);

  const list = useMediaList({ q, page, pageSize: PAGE_SIZE, kind: kind === 'all' ? undefined : kind });
  // Filtro também no navegador, caso a API devolva todos os tipos.
  const items = (list.data?.items ?? []).filter((m) => kind === 'all' || mediaKind(m) === kind);
  const missing = items.filter(isMissingAlt).length;
  // O filtro “sem descrição” só vale para imagens.
  const onlyMissingAlt = missingAltFilter && (kind === 'all' || kind === 'image');
  const visible = onlyMissingAlt ? items.filter(isMissingAlt) : items;

  return (
    <>
      <PageHeader
        title="Biblioteca de mídia"
        description="Todas as imagens, áudios e documentos (PDF, Word, Excel, PowerPoint) do site ficam aqui. Envie arquivos, escreva a descrição de cada imagem (importante para pessoas com deficiência visual) e reutilize-os em qualquer página."
      />

      <UploadDropzone onUploaded={(media) => media.length === 1 && setOpen(media[0]!)} />

      <div className="filters">
        <label className="filters__search">
          <Icon name="search" />
          <span className="sr-only">Buscar na biblioteca</span>
          <input type="search" className="input" placeholder="Buscar por nome, descrição ou legenda…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <div className="segmented" role="group" aria-label="Tipo de arquivo">
          {(
            [
              ['all', 'Todos'],
              ['image', 'Imagens'],
              ['audio', 'Áudios'],
              ['document', 'Documentos'],
            ] as [KindFilter, string][]
          ).map(([value, label]) => (
            <button key={value} type="button" className="segmented__btn" aria-pressed={kind === value} onClick={() => setKind(value)}>
              {label}
            </button>
          ))}
        </div>
        {(kind === 'all' || kind === 'image') && (
          <label className="check filters__check">
            <input type="checkbox" className="check__input" checked={missingAltFilter} onChange={(e) => setOnlyMissingAlt(e.target.checked)} />
            <span className="check__box" aria-hidden="true" />
            <span className="check__label">Só imagens sem descrição</span>
          </label>
        )}
      </div>

      {missing > 0 && !onlyMissingAlt && (
        <p className="alert alert--warning">
          <Icon name="alert" size={18} />
          <span>
            {missing === 1 ? '1 imagem desta página está' : `${missing} imagens desta página estão`} sem descrição (texto alternativo). Clique nela para
            completar.
          </span>
        </p>
      )}

      {list.isPending ? (
        <LoadingBlock label="Carregando a biblioteca…" />
      ) : list.isError ? (
        <ErrorState message={errorMessage(list.error)} onRetry={() => void list.refetch()} />
      ) : visible.length === 0 ? (
        <EmptyState icon={kind === 'document' ? 'file' : kind === 'audio' ? 'music' : 'image'} title={q ? 'Nada encontrado' : onlyMissingAlt ? 'Todas as imagens desta página têm descrição' : 'Nenhum arquivo aqui ainda'}>
          {q ? 'Tente outra palavra.' : onlyMissingAlt ? 'Muito bem!' : 'Envie os primeiros arquivos usando a área acima.'}
        </EmptyState>
      ) : (
        <>
          <MediaGrid items={visible} onSelect={setOpen} />
          <Pagination page={list.data.page} totalPages={list.data.totalPages} total={list.data.total} onChange={setPage} itemLabel={['arquivo', 'arquivos']} />
        </>
      )}

      <MediaDetailsModal media={open} onClose={() => setOpen(null)} />
    </>
  );
}
