import { formatDateLong, type Album } from '@apl/shared';
import { siteUrl } from '../../lib/site';
import { CollectionListPage } from '../../components/CollectionListPage';
import { Badge } from '../../components/ui/Badge';
import { ButtonLink, ExternalButtonLink } from '../../components/ui/Button';

export function AlbumsPage() {
  return (
    <CollectionListPage<Album>
      collection="albums"
      title="Galeria de Fotos"
      description="Álbuns de fotos, um por evento, na ordem exibida no site. Álbuns não publicados ficam guardados, mas não aparecem no site."
      icon="camera"
      newPath="/galeria/novo"
      newLabel="Novo álbum"
      editPath={(a) => `/galeria/${a.id}`}
      headerActions={
        <>
          <ButtonLink to="/paginas/galeria" icon="layers">
            Textos da página
          </ButtonLink>
          <ExternalButtonLink href={siteUrl('/galeria')}>Ver no site</ExternalButtonLink>
        </>
      }
      row={(a) => ({
        title: a.title,
        subtitle: [a.date ? formatDateLong(a.date) : null, `${a.photoIds.length} ${a.photoIds.length === 1 ? 'foto' : 'fotos'}`].filter(Boolean).join(' · '),
        imageId: a.coverId ?? a.photoIds[0] ?? null,
        badges: a.published ? undefined : <Badge tone="warning">Não publicado</Badge>,
      })}
      emptyTitle="Nenhum álbum ainda"
      emptyText="Crie um álbum para cada evento e envie as fotos de uma vez."
      itemNoun="este álbum"
      deleteHint={<p>As fotos continuam na Biblioteca de mídia.</p>}
    />
  );
}
