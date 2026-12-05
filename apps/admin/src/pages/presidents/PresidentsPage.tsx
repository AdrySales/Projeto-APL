import type { President } from '@apl/shared';
import { siteUrl } from '../../lib/site';
import { CollectionListPage } from '../../components/CollectionListPage';
import { Badge } from '../../components/ui/Badge';
import { ButtonLink, ExternalButtonLink } from '../../components/ui/Button';

export function PresidentsPage() {
  return (
    <CollectionListPage<President>
      collection="presidents"
      title="Galeria dos Presidentes"
      description="Presidentes da Academia, na ordem em que aparecem no site (normalmente do primeiro ao atual)."
      icon="crown"
      newPath="/presidentes/novo"
      newLabel="Novo presidente"
      editPath={(p) => `/presidentes/${p.id}`}
      headerActions={
        <>
          <ButtonLink to="/paginas/presidentes" icon="layers">
            Textos da página
          </ButtonLink>
          <ExternalButtonLink href={siteUrl('/presidentes')}>Ver no site</ExternalButtonLink>
        </>
      }
      row={(p) => ({
        title: p.name,
        subtitle: [p.term, p.badge].filter(Boolean).join(' · '),
        imageId: p.photoId,
        badges: p.isCurrent ? <Badge tone="gold">Presidente atual</Badge> : undefined,
      })}
      emptyTitle="Nenhum presidente cadastrado"
      emptyText="Cadastre os presidentes da Academia para montar a galeria."
      itemNoun="este presidente"
    />
  );
}
