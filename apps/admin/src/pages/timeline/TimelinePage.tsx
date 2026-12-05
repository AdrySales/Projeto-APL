import type { TimelineEvent } from '@apl/shared';
import { siteUrl } from '../../lib/site';
import { CollectionListPage } from '../../components/CollectionListPage';
import { ButtonLink, ExternalButtonLink } from '../../components/ui/Button';

export function TimelinePage() {
  return (
    <CollectionListPage<TimelineEvent>
      collection="timeline"
      title="Linha do tempo"
      description="Marcos da história da Academia, exibidos na aba Histórico na ordem abaixo."
      breadcrumbs={[{ label: 'Histórico' }, { label: 'Linha do tempo' }]}
      icon="clock"
      newPath="/historico/linha-do-tempo/novo"
      newLabel="Novo marco"
      editPath={(e) => `/historico/linha-do-tempo/${e.id}`}
      headerActions={
        <>
          <ButtonLink to="/paginas/historico" icon="layers">
            Textos da página
          </ButtonLink>
          <ExternalButtonLink href={siteUrl('/historico')}>Ver no site</ExternalButtonLink>
        </>
      }
      row={(e) => ({ title: `${e.year} — ${e.title}`, subtitle: e.description.slice(0, 140), imageId: e.imageId })}
      emptyTitle="Nenhum marco cadastrado"
      emptyText="Cadastre os acontecimentos importantes da história da Academia."
      itemNoun="este marco"
    />
  );
}
