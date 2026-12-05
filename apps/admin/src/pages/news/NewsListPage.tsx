import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { API, formatDateLong, type News, type NewsStatus, type Paginated, type WithMedia } from '@apl/shared';
import { api, errorMessage } from '../../lib/api';
import { siteUrl } from '../../lib/site';
import { collectionKeys } from '../../hooks/useCollection';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { Badge } from '../../components/ui/Badge';
import { ButtonLink } from '../../components/ui/Button';
import { EmptyState, ErrorState } from '../../components/ui/EmptyState';
import { Icon } from '../../components/ui/Icon';
import { PageHeader } from '../../components/ui/PageHeader';
import { Pagination } from '../../components/ui/Pagination';
import { LoadingBlock } from '../../components/ui/Spinner';
import { MediaThumb } from '../../components/media/MediaThumb';

const PAGE_SIZE = 20;

export function NewsListPage() {
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get('pagina')) || 1);
  const status = (params.get('status') ?? '') as NewsStatus | '';
  const [search, setSearch] = useState(params.get('busca') ?? '');
  const q = useDebouncedValue(search.trim());

  const setParam = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    setParams(next, { replace: true });
  };

  // Busca nova → volta para a página 1.
  useEffect(() => {
    if ((params.get('busca') ?? '') !== q) setParam({ busca: q, pagina: '' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const query = { q, status, page, pageSize: PAGE_SIZE };
  const list = useQuery({
    queryKey: collectionKeys.list('news', query),
    queryFn: ({ signal }) => api.get<Paginated<WithMedia<News>>>(API.admin.collection('news'), query, signal),
    placeholderData: keepPreviousData,
  });

  return (
    <>
      <PageHeader
        title="Notícias"
        description="Escreva, publique e atualize as notícias da Academia. Rascunhos não aparecem no site."
        actions={
          <>
            <ButtonLink to="/paginas/noticias" icon="layers">
              Textos da página
            </ButtonLink>
            <ButtonLink to="/noticias/nova" variant="primary" icon="plus">
              Nova notícia
            </ButtonLink>
          </>
        }
      />

      <div className="filters">
        <label className="filters__search">
          <Icon name="search" />
          <span className="sr-only">Buscar notícias</span>
          <input type="search" className="input" placeholder="Buscar pelo título…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <label className="filters__select">
          <span>Situação:</span>
          <select className="input input--select" value={status} onChange={(e) => setParam({ status: e.target.value, pagina: '' })}>
            <option value="">Todas</option>
            <option value="PUBLISHED">Publicadas</option>
            <option value="DRAFT">Rascunhos</option>
          </select>
        </label>
      </div>

      {list.isPending ? (
        <LoadingBlock />
      ) : list.isError ? (
        <ErrorState message={errorMessage(list.error)} onRetry={() => void list.refetch()} />
      ) : list.data.items.length === 0 ? (
        q || status ? (
          <EmptyState icon="search" title="Nenhuma notícia encontrada">
            Tente outra busca ou mude o filtro de situação.
          </EmptyState>
        ) : (
          <EmptyState
            icon="news"
            title="Nenhuma notícia ainda"
            action={
              <ButtonLink to="/noticias/nova" variant="primary" icon="plus">
                Escrever a primeira notícia
              </ButtonLink>
            }
          >
            As notícias publicadas aparecem na página inicial e na aba Notícias do site.
          </EmptyState>
        )
      ) : (
        <>
          <ul className={['news-list', list.isPlaceholderData && 'is-stale'].filter(Boolean).join(' ')}>
            {list.data.items.map((n) => (
              <li key={n.id} className="news-row">
                <MediaThumb id={n.coverId} media={n.cover} className="news-row__thumb" />
                <div className="news-row__text">
                  <Link to={`/noticias/${n.id}`} className="news-row__title">
                    {n.title}
                  </Link>
                  <div className="news-row__meta">
                    <span>{formatDateLong(n.publishedAt)}</span>
                    {n.status === 'PUBLISHED' ? <Badge tone="success">Publicada</Badge> : <Badge tone="warning">Rascunho</Badge>}
                    {n.featured && (
                      <Badge tone="gold">
                        <Icon name="star" size={12} /> Destaque
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="news-row__actions">
                  {n.status === 'PUBLISHED' && (
                    <a className="btn btn--ghost btn--sm" href={siteUrl(`/noticias/${n.slug}`)} target="_blank" rel="noopener noreferrer">
                      <Icon name="external" size={16} />
                      <span>Ver no site</span>
                    </a>
                  )}
                  <ButtonLink to={`/noticias/${n.id}`} size="sm" icon="edit">
                    Editar
                  </ButtonLink>
                </div>
              </li>
            ))}
          </ul>
          <Pagination
            page={list.data.page}
            totalPages={list.data.totalPages}
            total={list.data.total}
            onChange={(p) => setParam({ pagina: p > 1 ? String(p) : '' })}
            itemLabel={['notícia', 'notícias']}
          />
        </>
      )}
    </>
  );
}
