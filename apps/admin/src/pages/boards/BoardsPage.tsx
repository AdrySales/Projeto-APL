import type { Board } from '@apl/shared';
import { siteUrl } from '../../lib/site';
import { CollectionListPage } from '../../components/CollectionListPage';
import { Badge } from '../../components/ui/Badge';
import { ButtonLink, ExternalButtonLink } from '../../components/ui/Button';

export function BoardsPage() {
  return (
    <CollectionListPage<Board>
      collection="boards"
      title="Diretorias"
      description="Gestões da Academia. A diretoria marcada como atual aparece em destaque; as demais, em “Diretorias anteriores”, na ordem abaixo."
      icon="briefcase"
      newPath="/diretorias/nova"
      newLabel="Nova diretoria"
      editPath={(b) => `/diretorias/${b.id}`}
      headerActions={
        <>
          <ButtonLink to="/paginas/diretoria" icon="layers">
            Textos da página
          </ButtonLink>
          <ExternalButtonLink href={siteUrl('/diretoria')}>Ver no site</ExternalButtonLink>
        </>
      }
      row={(b) => ({
        title: b.title,
        subtitle: `${b.members.length} ${b.members.length === 1 ? 'integrante' : 'integrantes'}${b.councils.length ? ` · ${b.councils.length} conselho(s)` : ''}`,
        imageId: b.imageId,
        badges: b.isCurrent ? <Badge tone="gold">Diretoria atual</Badge> : undefined,
      })}
      emptyTitle="Nenhuma diretoria cadastrada"
      emptyText="Cadastre a diretoria atual e as gestões anteriores."
      itemNoun="esta diretoria"
    />
  );
}
