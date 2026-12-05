import type { Insignia } from '@apl/shared';
import { siteUrl } from '../../lib/site';
import { CollectionListPage } from '../../components/CollectionListPage';
import { ButtonLink, ExternalButtonLink } from '../../components/ui/Button';

export function InsigniasPage() {
  return (
    <CollectionListPage<Insignia>
      collection="insignias"
      title="Insígnias"
      description="Comendas, medalhas, diplomas e símbolos da Academia, na ordem exibida no site."
      icon="award"
      newPath="/insignias/nova"
      newLabel="Nova insígnia"
      editPath={(i) => `/insignias/${i.id}`}
      headerActions={
        <>
          <ButtonLink to="/paginas/insignias" icon="layers">
            Textos da página
          </ButtonLink>
          <ExternalButtonLink href={siteUrl('/insignias')}>Ver no site</ExternalButtonLink>
        </>
      }
      row={(i) => ({ title: i.title, subtitle: i.tag, imageId: i.imageId })}
      emptyTitle="Nenhuma insígnia cadastrada"
      emptyText="Cadastre as insígnias e honrarias da Academia."
      itemNoun="esta insígnia"
    />
  );
}
