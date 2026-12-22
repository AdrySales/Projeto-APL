import { useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';
import { API, CHAIR_COUNT, bookSchema, pad2, type Book, type Chair } from '@apl/shared';
import { useEntityForm } from '../../hooks/useEntityForm';
import { api } from '../../lib/api';
import { siteUrl } from '../../lib/site';
import { typedFields } from '../../components/form/FormFields';
import { EntityFormPage } from '../../components/form/EntityFormPage';
import { FormSection } from '../../components/form/FormSection';
import { SlugField } from '../../components/form/SlugField';
import { Badge } from '../../components/ui/Badge';
import { ExternalButtonLink } from '../../components/ui/Button';
import { CHAIRS_KEY } from '../academics/ChairsPage';
import { BookPagesField } from './BookPagesField';

/** No formulário a cadeira é texto ("" = nenhuma, "1"…"40"); vira número ou null ao enviar. */
const bookFormSchema = bookSchema.extend({ chairNumber: z.string().default('') });

type In = z.input<typeof bookFormSchema>;
type Out = z.output<typeof bookFormSchema>;
const F = typedFields<In>();

const EMPTY: In = {
  title: '',
  slug: '',
  subtitle: '',
  author: '',
  chairNumber: '',
  year: '',
  publisher: '',
  coverId: null,
  synopsis: '',
  orderInfo: '',
  buyUrl: '',
  pages: [],
  featured: false,
  published: true,
};

/** Opções "Nenhuma" + cadeiras 1–40 (com o nome do ocupante, quando a lista de cadeiras já foi carregada). */
function useChairOptions() {
  const chairs = useQuery({
    queryKey: CHAIRS_KEY,
    queryFn: ({ signal }) => api.get<Chair[]>(API.admin.chairs, undefined, signal),
    staleTime: 60_000,
  });
  const byNumber = new Map((chairs.data ?? []).map((c) => [c.number, c]));
  return [
    { value: '', label: 'Nenhuma' },
    ...Array.from({ length: CHAIR_COUNT }, (_, i) => {
      const n = i + 1;
      const who = byNumber.get(n)?.occupantName?.trim();
      return { value: String(n), label: `Cadeira ${pad2(n)}${who ? ` — ${who}` : ''}` };
    }),
  ];
}

export function BookFormPage() {
  const { id } = useParams();
  const chairOptions = useChairOptions();
  const entity = useEntityForm<In, Out, Book>({
    collection: 'books',
    id,
    schema: bookFormSchema,
    empty: EMPTY,
    fromRecord: (b) => ({
      title: b.title,
      slug: b.slug,
      subtitle: b.subtitle,
      author: b.author,
      chairNumber: b.chairNumber ? String(b.chairNumber) : '',
      year: b.year,
      publisher: b.publisher,
      coverId: b.coverId,
      synopsis: b.synopsis,
      orderInfo: b.orderInfo,
      buyUrl: b.buyUrl,
      pages: (b.pages ?? []).map((p) => ({ title: p.title, text: p.text })),
      featured: b.featured,
      published: b.published,
    }),
    toPayload: (v) => ({ ...v, chairNumber: v.chairNumber ? Number(v.chairNumber) : null }),
    listPath: '/antologias',
    editPath: (newId) => `/antologias/${newId}`,
    messages: { created: 'Livro cadastrado.', saved: 'Livro salvo.', deleted: 'Livro excluído.' },
  });
  const record = entity.item.data;

  return (
    <EntityFormPage
      entity={entity}
      title={entity.isNew ? 'Novo livro' : 'Editar livro'}
      breadcrumbs={[{ label: 'Antologias', to: '/antologias' }, { label: entity.isNew ? 'Novo' : record?.title ?? '…' }]}
      headerActions={
        record && (
          <>
            {record.featured && <Badge tone="gold">Destaque</Badge>}
            {!record.published && <Badge tone="warning">Não publicado</Badge>}
            {record.published && <ExternalButtonLink href={siteUrl(`/antologias/${record.slug}`)}>Ver no site</ExternalButtonLink>}
          </>
        )
      }
      deleteTitle="Excluir este livro?"
      deleteText={<p>“{record?.title}” e todas as suas páginas de leitura serão removidos do site. A capa continua na Biblioteca de mídia. Esta ação não pode ser desfeita.</p>}
    >
      <div className="news-form">
        <div className="news-form__main">
          <FormSection title="Livro" columns={2}>
            <F.Text name="title" label="Título" required maxLength={200} fieldClassName="span-2" help="Ex.: Versos da Mata Sul" />
            <F.Text name="subtitle" label="Subtítulo" maxLength={200} fieldClassName="span-2" help="Opcional. Ex.: poemas reunidos (1990–2020)" />
            <div className="span-2">
              <SlugField basePath="/antologias/" />
            </div>
            <F.Text name="author" label="Autor(a)" required maxLength={160} help="Como deve aparecer no site. Ex.: Maria da Silva" />
            <F.Select name="chairNumber" label="Cadeira do autor na Academia" options={chairOptions} help="Opcional. Liga o livro à cadeira do(a) acadêmico(a)." />
            <F.TextArea
              name="synopsis"
              label="Apresentação"
              rows={7}
              maxLength={4000}
              fieldClassName="span-2"
              help="Texto de apresentação do livro (como o da contracapa). Para um novo parágrafo, deixe uma linha em branco."
            />
          </FormSection>
          <BookPagesField />
        </div>
        <aside className="news-form__side">
          <FormSection title="Publicação">
            <F.Checkbox name="published" label="Publicado (visível no site)" help="Desmarque para preparar o livro antes de mostrá-lo." />
            <F.Checkbox
              name="featured"
              label="Destaque na página inicial"
              help="O livro aparece aberto na vitrine da página inicial. Se nenhum estiver marcado, aparece o primeiro da lista; se vários estiverem, vale o primeiro marcado."
            />
          </FormSection>
          <FormSection title="Capa">
            <F.Image name="coverId" label="Capa do livro" emptyText="Sem capa: o site mostra uma capa com o título." help="De preferência na vertical (em pé), como a capa impressa." />
          </FormSection>
          <FormSection title="Edição">
            <F.Text name="year" label="Ano" maxLength={20} help="Ex.: 2024" />
            <F.Text name="publisher" label="Editora / edição" maxLength={200} help="Ex.: Editora Bagaço, 2ª edição" />
          </FormSection>
          <FormSection title="Como adquirir">
            <F.TextArea
              name="orderInfo"
              label="Informações para compra"
              rows={4}
              maxLength={1000}
              help="Ex.: Pedidos pelo WhatsApp (81) 99999-0000 · R$ 40,00. Em branco = não exibe."
            />
            <F.Text name="buyUrl" label="Link para comprar" maxLength={500} inputMode="url" placeholder="https://" help="Opcional. Loja virtual ou link do WhatsApp (https://wa.me/55…)." />
          </FormSection>
        </aside>
      </div>
    </EntityFormPage>
  );
}
