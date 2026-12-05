import { ACERVO_CATEGORY_LABELS, type AcervoPage } from '@apl/shared';
import { siteUrl } from '../../lib/site';
import { CollectionListPage } from '../../components/CollectionListPage';
import { Badge } from '../../components/ui/Badge';
import { ButtonLink, ExternalButtonLink } from '../../components/ui/Button';

export function AcervoListPage() {
  return (
    <CollectionListPage<AcervoPage>
      collection="acervo"
      title="Acervo"
      description="Documentos, atas, textos literários, hino e memórias da Academia, na ordem exibida no site."
      icon="archive"
      newPath="/acervo/novo"
      newLabel="Novo item do acervo"
      editPath={(p) => `/acervo/${p.id}`}
      headerActions={
        <>
          <ButtonLink to="/paginas/acervo" icon="layers">
            Textos da página
          </ButtonLink>
          <ExternalButtonLink href={siteUrl('/acervo')}>Ver no site</ExternalButtonLink>
        </>
      }
      row={(p) => ({
        title: p.title,
        subtitle: [ACERVO_CATEGORY_LABELS[p.category] ?? p.category, p.summary].filter(Boolean).join(' · '),
        imageId: p.coverId,
        badges: (
          <>
            {p.audioId && <Badge tone="gold">Com áudio</Badge>}
            {!p.published && <Badge tone="warning">Não publicado</Badge>}
          </>
        ),
      })}
      emptyTitle="O acervo está vazio"
      emptyText="Cadastre o estatuto, as atas, poemas, o hino e outros documentos da Academia."
      itemNoun="este item do acervo"
    />
  );
}
