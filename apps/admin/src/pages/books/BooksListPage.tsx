import type { Book } from '@apl/shared';
import { siteUrl } from '../../lib/site';
import { CollectionListPage } from '../../components/CollectionListPage';
import { Badge } from '../../components/ui/Badge';
import { ButtonLink, ExternalButtonLink } from '../../components/ui/Button';

/** Na listagem a API pode mandar só a contagem de páginas. */
type BookRow = Book & { pageCount?: number };

function pagesLabel(b: BookRow): string | null {
  const n = b.pages?.length ?? b.pageCount ?? 0;
  if (n === 0) return null;
  return n === 1 ? '1 página de leitura' : `${n} páginas de leitura`;
}

export function BooksListPage() {
  return (
    <CollectionListPage<BookRow>
      collection="books"
      title="Antologias"
      description="Antologias e livros da Academia, na ordem da estante do site (aba Antologias). O livro em destaque aparece aberto na página inicial."
      icon="bookOpen"
      newPath="/antologias/novo"
      newLabel="Novo livro"
      editPath={(b) => `/antologias/${b.id}`}
      headerActions={
        <>
          <ButtonLink to="/paginas/livros" icon="layers">
            Textos da página
          </ButtonLink>
          <ExternalButtonLink href={siteUrl('/antologias')}>Ver no site</ExternalButtonLink>
        </>
      }
      row={(b) => ({
        title: b.subtitle ? `${b.title}: ${b.subtitle}` : b.title,
        subtitle: [b.author, b.chairNumber ? `Cadeira ${b.chairNumber}` : null, b.year, pagesLabel(b)].filter(Boolean).join(' · '),
        imageId: b.coverId,
        badges: (
          <>
            {b.featured && <Badge tone="gold">Destaque</Badge>}
            {!b.published && <Badge tone="warning">Não publicado</Badge>}
          </>
        ),
      })}
      emptyTitle="Nenhum livro cadastrado"
      emptyText="Cadastre as antologias da Academia, com capa, apresentação, como adquirir e páginas de leitura (sumário, prefácio, trechos)."
      itemNoun="este livro"
    />
  );
}
