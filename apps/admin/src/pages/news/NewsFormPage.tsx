import { useParams } from 'react-router';
import type { z } from 'zod';
import { newsSchema, type News } from '@apl/shared';
import { useEntityForm } from '../../hooks/useEntityForm';
import { dateInputToIso, isoToDateInput, todayInput } from '../../lib/dates';
import { siteUrl } from '../../lib/site';
import { typedFields } from '../../components/form/FormFields';
import { EntityFormPage } from '../../components/form/EntityFormPage';
import { FormSection } from '../../components/form/FormSection';
import { SlugField } from '../../components/form/SlugField';
import { Badge } from '../../components/ui/Badge';
import { Button, ExternalButtonLink } from '../../components/ui/Button';

type NewsIn = z.input<typeof newsSchema>;
type NewsOut = z.output<typeof newsSchema>;
const F = typedFields<NewsIn>();

const EMPTY: NewsIn = {
  title: '',
  slug: '',
  publishedAt: todayInput(),
  summary: '',
  content: '',
  coverId: null,
  galleryIds: [],
  externalUrl: '',
  featured: false,
  status: 'DRAFT',
};

export function NewsFormPage() {
  const { id } = useParams();
  const entity = useEntityForm<NewsIn, NewsOut, News>({
    collection: 'news',
    id,
    schema: newsSchema,
    empty: EMPTY,
    fromRecord: (n) => ({
      title: n.title,
      slug: n.slug,
      publishedAt: isoToDateInput(n.publishedAt),
      summary: n.summary,
      content: n.content,
      coverId: n.coverId,
      galleryIds: n.galleryIds ?? [],
      externalUrl: n.externalUrl,
      featured: n.featured,
      status: n.status,
    }),
    // Data escolhida → meio-dia no horário de Brasília (não "volta um dia").
    // (o Zod converte "AAAA-MM-DD" para meia-noite UTC; recuperamos o dia escolhido.)
    toPayload: (v) => ({ ...v, publishedAt: dateInputToIso(v.publishedAt.toISOString().slice(0, 10)) }),
    listPath: '/noticias',
    editPath: (newId) => `/noticias/${newId}`,
    messages: { created: 'Notícia criada.', saved: 'Notícia salva.', deleted: 'Notícia excluída.' },
  });

  const record = entity.item.data;
  const published = record?.status === 'PUBLISHED';

  return (
    <EntityFormPage
      entity={entity}
      title={entity.isNew ? 'Nova notícia' : 'Editar notícia'}
      breadcrumbs={[{ label: 'Notícias', to: '/noticias' }, { label: entity.isNew ? 'Nova' : record?.title ?? '…' }]}
      headerActions={
        record && (
          <>
            {published ? <Badge tone="success">Publicada</Badge> : <Badge tone="warning">Rascunho — não aparece no site</Badge>}
            {published && <ExternalButtonLink href={siteUrl(`/noticias/${record.slug}`)}>Ver no site</ExternalButtonLink>}
          </>
        )
      }
      deleteTitle="Excluir esta notícia?"
      deleteText={<p>A notícia “{record?.title}” será removida do site. As imagens continuam na biblioteca. Esta ação não pode ser desfeita.</p>}
      saveActions={
        published ? (
          <>
            <Button onClick={entity.submit({ status: 'DRAFT' })} disabled={entity.saving}>
              Despublicar (voltar a rascunho)
            </Button>
            <Button variant="primary" icon="check" loading={entity.saving} onClick={entity.submit({ status: 'PUBLISHED' })}>
              Salvar alterações
            </Button>
          </>
        ) : (
          <>
            <Button onClick={entity.submit({ status: 'DRAFT' })} loading={entity.saving}>
              Salvar rascunho
            </Button>
            <Button variant="primary" icon="globe" disabled={entity.saving} onClick={entity.submit({ status: 'PUBLISHED' })}>
              Publicar
            </Button>
          </>
        )
      }
    >
      <div className="news-form">
        <div className="news-form__main">
          <FormSection title="Texto">
            <F.Text name="title" label="Título" required maxLength={200} />
            <SlugField basePath="/noticias/" />
            <F.TextArea
              name="summary"
              label="Resumo"
              rows={3}
              maxLength={600}
              help="Uma ou duas frases. Aparece nas listas de notícias e ao compartilhar nas redes sociais."
            />
            <F.RichText
              name="content"
              label="Conteúdo"
              help="Use os botões acima do texto para formatar. Para colar de outro programa sem a formatação, use Ctrl+Shift+V."
            />
          </FormSection>
          <FormSection title="Galeria de fotos" description="Opcional. Fotos exibidas abaixo do texto, na ordem escolhida.">
            <F.Gallery name="galleryIds" label="Imagens da galeria" max={60} />
          </FormSection>
        </div>
        <aside className="news-form__side">
          <FormSection title="Publicação">
            <F.Text name="publishedAt" type="date" label="Data da notícia" required help="Data exibida no site; as notícias são ordenadas por ela." />
            <F.Checkbox name="featured" label="Destacar na página inicial" help="A notícia publicada mais recente com destaque aparece em evidência na página inicial." />
          </FormSection>
          <FormSection title="Imagem de capa">
            <F.Image name="coverId" label="Capa" help="Aparece no topo da notícia e nas listas. Prefira fotos horizontais." />
          </FormSection>
          <FormSection title="Link externo">
            <F.Text
              name="externalUrl"
              type="url"
              label="Matéria completa em outro site"
              placeholder="https://"
              maxLength={500}
              help="Opcional. Se preenchido, a notícia mostra um botão “Ler matéria completa”."
            />
          </FormSection>
        </aside>
      </div>
    </EntityFormPage>
  );
}

