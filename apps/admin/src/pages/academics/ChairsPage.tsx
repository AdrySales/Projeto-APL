import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { API, CHAIR_COUNT, isChairFilled, pad2, type Chair, type WithMedia } from '@apl/shared';
import { api, errorMessage } from '../../lib/api';
import { siteUrl } from '../../lib/site';
import { ButtonLink, ExternalButtonLink } from '../../components/ui/Button';
import { ErrorState } from '../../components/ui/EmptyState';
import { PageHeader } from '../../components/ui/PageHeader';
import { LoadingBlock } from '../../components/ui/Spinner';
import { MediaThumb } from '../../components/media/MediaThumb';
import { ChairFormModal } from './ChairFormModal';

export const CHAIRS_KEY = ['chairs'] as const;
type Filter = 'all' | 'filled' | 'empty';

export function ChairsPage() {
  const [filter, setFilter] = useState<Filter>('all');
  const [editing, setEditing] = useState<WithMedia<Chair> | null>(null);
  const chairs = useQuery({
    queryKey: CHAIRS_KEY,
    queryFn: ({ signal }) => api.get<WithMedia<Chair>[]>(API.admin.chairs, undefined, signal),
  });

  const list = chairs.data ?? [];
  const filled = list.filter(isChairFilled).length;
  const shown = list.filter((c) => (filter === 'all' ? true : filter === 'filled' ? isChairFilled(c) : !isChairFilled(c)));

  return (
    <>
      <PageHeader
        title="Cadeiras"
        description={`As ${CHAIR_COUNT} cadeiras da Academia, cada uma com seu patrono e seu ocupante. Clique em uma cadeira para editá-la.`}
        breadcrumbs={[{ label: 'Acadêmicos e Patronos' }, { label: 'Cadeiras' }]}
        actions={
          <>
            <ButtonLink to="/paginas/academicos" icon="layers">
              Textos da página
            </ButtonLink>
            <ExternalButtonLink href={siteUrl('/academicos')}>Ver no site</ExternalButtonLink>
          </>
        }
      />

      {chairs.isPending ? (
        <LoadingBlock />
      ) : chairs.isError ? (
        <ErrorState message={errorMessage(chairs.error)} onRetry={() => void chairs.refetch()} />
      ) : (
        <>
          <div className="filters">
            <div className="segmented" role="group" aria-label="Filtrar cadeiras">
              {(
                [
                  ['all', `Todas (${list.length})`],
                  ['filled', `Preenchidas (${filled})`],
                  ['empty', `Vagas (${list.length - filled})`],
                ] as [Filter, string][]
              ).map(([value, label]) => (
                <button key={value} type="button" className="segmented__btn" aria-pressed={filter === value} onClick={() => setFilter(value)}>
                  {label}
                </button>
              ))}
            </div>
          </div>
          <ul className="chairs">
            {shown.map((c) => {
              const isFilled = isChairFilled(c);
              return (
                <li key={c.number}>
                  <button type="button" className={['chair', isFilled ? 'is-filled' : 'is-empty'].join(' ')} onClick={() => setEditing(c)}>
                    <span className="chair__num">{pad2(c.number)}</span>
                    <span className="chair__photos">
                      <MediaThumb id={c.patronPhotoId} media={c.patronPhoto} className="chair__photo" />
                      <MediaThumb id={c.occupantPhotoId} media={c.occupantPhoto} className="chair__photo" />
                    </span>
                    <span className="chair__text">
                      <span className="chair__line">
                        <span className="chair__label">Patrono</span> {c.patronName || <em className="muted">não informado</em>}
                      </span>
                      <span className="chair__line">
                        <span className="chair__label">Ocupante</span> {c.occupantName || <em className="muted">vaga</em>}
                      </span>
                    </span>
                    <span className="sr-only">— editar cadeira {c.number}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <ChairFormModal chair={editing} onClose={() => setEditing(null)} />
    </>
  );
}
