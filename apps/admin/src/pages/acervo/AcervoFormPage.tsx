import { useParams } from 'react-router';
import type { z } from 'zod';
import { ACERVO_CATEGORIES, ACERVO_CATEGORY_LABELS, acervoPageSchema, type AcervoPage } from '@apl/shared';
import { useEntityForm } from '../../hooks/useEntityForm';
import { siteUrl } from '../../lib/site';
import { typedFields } from '../../components/form/FormFields';
import { EntityFormPage } from '../../components/form/EntityFormPage';
import { FormSection } from '../../components/form/FormSection';
import { SlugField } from '../../components/form/SlugField';
import { Badge } from '../../components/ui/Badge';
import { ExternalButtonLink } from '../../components/ui/Button';

type In = z.input<typeof acervoPageSchema>;
type Out = z.output<typeof acervoPageSchema>;
const F = typedFields<In>();
const CATEGORY_OPTIONS = ACERVO_CATEGORIES.map((value) => ({ value, label: ACERVO_CATEGORY_LABELS[value] }));

export function AcervoFormPage() {
  const { id } = useParams();
  const entity = useEntityForm<In, Out, AcervoPage>({
    collection: 'acervo',
    id,
    schema: acervoPageSchema,
    empty: { title: '', slug: '', category: 'institucional', summary: '', content: '', coverId: null, audioId: null, published: true },
    fromRecord: (p) => ({
      title: p.title,
      slug: p.slug,
      category: p.category,
      summary: p.summary,
      content: p.content,
      coverId: p.coverId,
      audioId: p.audioId,
      published: p.published,
    }),
    listPath: '/acervo',
    editPath: (newId) => `/acervo/${newId}`,
    messages: { created: 'Item do acervo criado.', saved: 'Item do acervo salvo.', deleted: 'Item do acervo excluído.' },
  });
  const record = entity.item.data;

  return (
    <EntityFormPage
      entity={entity}
      title={entity.isNew ? 'Novo item do acervo' : 'Editar item do acervo'}
      breadcrumbs={[{ label: 'Acervo', to: '/acervo' }, { label: entity.isNew ? 'Novo' : record?.title ?? '…' }]}
      headerActions={
        record && (
          <>
            {!record.published && <Badge tone="warning">Não publicado</Badge>}
            {record.published && <ExternalButtonLink href={siteUrl(`/acervo/${record.slug}`)}>Ver no site</ExternalButtonLink>}
          </>
        )
      }
      deleteTitle="Excluir este item do acervo?"
      deleteText={<p>“{record?.title}” será removido do site. Imagens e áudios continuam na Biblioteca de mídia. Esta ação não pode ser desfeita.</p>}
    >
      <div className="news-form">
        <div className="news-form__main">
          <FormSection title="Texto">
            <F.Text name="title" label="Título" required maxLength={200} help="Ex.: Estatuto da Academia, Ata de fundação, Hino da APLE" />
            <SlugField basePath="/acervo/" />
            <F.TextArea name="summary" label="Resumo" rows={3} maxLength={600} help="Uma ou duas frases exibidas na lista do acervo." />
            <F.RichText name="content" label="Conteúdo" help="Use os botões acima do texto para formatar. Para colar sem a formatação de outro programa, use Ctrl+Shift+V." />
          </FormSection>
        </div>
        <aside className="news-form__side">
          <FormSection title="Publicação">
            <F.Select name="category" label="Seção do acervo" options={CATEGORY_OPTIONS} />
            <F.Checkbox name="published" label="Publicado (visível no site)" />
          </FormSection>
          <FormSection title="Imagem de capa">
            <F.Image name="coverId" label="Capa" help="Opcional." />
          </FormSection>
          <FormSection title="Áudio">
            <F.Audio name="audioId" label="Arquivo de áudio" help="Opcional. Ex.: gravação do hino ou de um poema (MP3, até 40 MB)." />
          </FormSection>
        </aside>
      </div>
    </EntityFormPage>
  );
}
