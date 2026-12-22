import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { API, CHAIR_COUNT, formatDateLong, type News, type WithMedia } from '@apl/shared';
import { api, errorMessage } from '../../lib/api';
import { PUBLIC_SITE_URL } from '../../lib/site';
import { Badge } from '../../components/ui/Badge';
import { ButtonLink, ExternalButtonLink } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState, ErrorState } from '../../components/ui/EmptyState';
import { Icon, type IconName } from '../../components/ui/Icon';
import { PageHeader } from '../../components/ui/PageHeader';
import { LoadingBlock } from '../../components/ui/Spinner';
import { MediaThumb } from '../../components/media/MediaThumb';
import { useMe } from '../../hooks/useAuth';

interface DashboardData {
  counts: {
    news: number;
    newsDrafts: number;
    media: number;
    members: number;
    presidents: number;
    boards: number;
    insignias: number;
    timeline: number;
    chairsFilled: number;
    // Contagens das coleções novas (podem não existir em versões antigas da API).
    albums?: number;
    acervo?: number;
    books?: number;
  };
  recentNews: WithMedia<News>[];
}

interface Stat {
  label: string;
  value: number | string;
  to: string;
  icon: IconName;
  note?: string;
}

const QUICK: { to: string; label: string; icon: IconName }[] = [
  { to: '/noticias/nova', label: 'Escrever uma notícia', icon: 'plus' },
  { to: '/midia', label: 'Enviar imagens', icon: 'upload' },
  { to: '/galeria/novo', label: 'Criar álbum de fotos', icon: 'camera' },
  { to: '/antologias/novo', label: 'Cadastrar uma antologia', icon: 'bookOpen' },
  { to: '/academicos/cadeiras', label: 'Editar cadeiras', icon: 'book' },
  { to: '/paginas/inicio', label: 'Textos da página inicial', icon: 'home' },
  { to: '/configuracoes', label: 'Contatos e redes sociais', icon: 'settings' },
];

export function DashboardPage() {
  const me = useMe();
  const dash = useQuery({
    queryKey: ['dashboard'],
    queryFn: ({ signal }) => api.get<DashboardData>(API.admin.dashboard, undefined, signal),
  });

  const c = dash.data?.counts;
  const stats: Stat[] = c
    ? [
        { label: 'Notícias', value: c.news, to: '/noticias', icon: 'news', note: c.newsDrafts ? `${c.newsDrafts} em rascunho` : undefined },
        ...(c.albums !== undefined ? [{ label: 'Álbuns de fotos', value: c.albums, to: '/galeria', icon: 'camera' as const }] : []),
        ...(c.acervo !== undefined ? [{ label: 'Itens do acervo', value: c.acervo, to: '/acervo', icon: 'archive' as const }] : []),
        ...(c.books !== undefined ? [{ label: 'Antologias', value: c.books, to: '/antologias', icon: 'bookOpen' as const }] : []),
        { label: 'Arquivos de mídia', value: c.media, to: '/midia', icon: 'image' },
        { label: 'Cadeiras preenchidas', value: `${c.chairsFilled}/${CHAIR_COUNT}`, to: '/academicos/cadeiras', icon: 'book' },
        { label: 'Membros', value: c.members, to: '/academicos/membros', icon: 'users' },
        { label: 'Presidentes', value: c.presidents, to: '/presidentes', icon: 'crown' },
        { label: 'Diretorias', value: c.boards, to: '/diretorias', icon: 'briefcase' },
        { label: 'Insígnias', value: c.insignias, to: '/insignias', icon: 'award' },
        { label: 'Marcos históricos', value: c.timeline, to: '/historico/linha-do-tempo', icon: 'clock' },
      ]
    : [];

  return (
    <>
      <PageHeader
        title="Painel"
        description={me.data ? `Bem-vindo(a) ao Configurador. Aqui você mantém o site da Academia atualizado.` : undefined}
        actions={
          <ExternalButtonLink href={PUBLIC_SITE_URL} icon="globe" variant="secondary">
            Ver site
          </ExternalButtonLink>
        }
      />

      {dash.isPending ? (
        <LoadingBlock />
      ) : dash.isError ? (
        <ErrorState message={errorMessage(dash.error)} onRetry={() => void dash.refetch()} />
      ) : (
        <>
          <ul className="stats">
            {stats.map((s) => (
              <li key={s.label}>
                <Link to={s.to} className="stat">
                  <span className="stat__icon">
                    <Icon name={s.icon} size={22} />
                  </span>
                  <span className="stat__value">{s.value}</span>
                  <span className="stat__label">{s.label}</span>
                  {s.note && <span className="stat__note">{s.note}</span>}
                </Link>
              </li>
            ))}
          </ul>

          <div className="dash-grid">
            <Card
              title="Notícias recentes"
              actions={
                <ButtonLink to="/noticias/nova" size="sm" variant="primary" icon="plus">
                  Nova notícia
                </ButtonLink>
              }
            >
              {dash.data.recentNews.length === 0 ? (
                <EmptyState icon="news" title="Nenhuma notícia ainda">
                  Comece escrevendo a primeira notícia da Academia.
                </EmptyState>
              ) : (
                <ul className="recent">
                  {dash.data.recentNews.map((n) => (
                    <li key={n.id}>
                      <Link to={`/noticias/${n.id}`} className="recent__item">
                        <MediaThumb id={n.coverId} media={n.cover} className="recent__thumb" />
                        <span className="recent__text">
                          <span className="recent__title">{n.title}</span>
                          <span className="recent__meta">
                            {formatDateLong(n.publishedAt)} ·{' '}
                            {n.status === 'PUBLISHED' ? <Badge tone="success">Publicada</Badge> : <Badge tone="warning">Rascunho</Badge>}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card title="Atalhos">
              <ul className="quick">
                {QUICK.map((q) => (
                  <li key={q.to}>
                    <Link to={q.to} className="quick__link">
                      <Icon name={q.icon} />
                      {q.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <a href={PUBLIC_SITE_URL} target="_blank" rel="noopener noreferrer" className="quick__link">
                    <Icon name="external" />
                    Abrir o site público <span className="sr-only">(abre em nova aba)</span>
                  </a>
                </li>
              </ul>
            </Card>
          </div>
        </>
      )}
    </>
  );
}
