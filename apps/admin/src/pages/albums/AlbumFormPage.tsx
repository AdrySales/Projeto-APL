import { useParams } from 'react-router';
import { z } from 'zod';
import { albumSchema, type Album } from '@apl/shared';
import { useEntityForm } from '../../hooks/useEntityForm';
import { dateInputToIso, isoToDateInput } from '../../lib/dates';
import { siteUrl } from '../../lib/site';
import { typedFields } from '../../components/form/FormFields';
import { EntityFormPage } from '../../components/form/EntityFormPage';
import { FormSection } from '../../components/form/FormSection';
import { SlugField } from '../../components/form/SlugField';
import { Badge } from '../../components/ui/Badge';
import { ExternalButtonLink } from '../../components/ui/Button';

/** No formulário a data é texto "AAAA-MM-DD" (vazio = sem data); vira ISO ou null ao enviar. */
const albumFormSchema = albumSchema.extend({ date: z.string().default('') });

type In = z.input<typeof albumFormSchema>;
type Out = z.output<typeof albumFormSchema>;
const F = typedFields<In>();

export function AlbumFormPage() {
  const { id } = useParams();
  const entity = useEntityForm<In, Out, Album>({
    collection: 'albums',
    id,
    schema: albumFormSchema,
    empty: { title: '', slug: '', date: '', description: '', coverId: null, photoIds: [], published: true },
    fromRecord: (a) => ({
      title: a.title,
      slug: a.slug,
      date: a.date ? isoToDateInput(a.date) : '',
      description: a.description,
      coverId: a.coverId,
      photoIds: a.photoIds ?? [],
      published: a.published,
    }),
    toPayload: (v) => ({ ...v, date: v.date ? dateInputToIso(v.date) : null }),
    listPath: '/galeria',
    editPath: (newId) => `/galeria/${newId}`,
    messages: { created: 'Álbum criado.', saved: 'Álbum salvo.', deleted: 'Álbum excluído.' },
  });
  const record = entity.item.data;

  return (
    <EntityFormPage
      entity={entity}
      title={entity.isNew ? 'Novo álbum' : 'Editar álbum'}
      breadcrumbs={[{ label: 'Galeria de Fotos', to: '/galeria' }, { label: entity.isNew ? 'Novo' : record?.title ?? '…' }]}
      headerActions={
        record && (
          <>
            {!record.published && <Badge tone="warning">Não publicado</Badge>}
            {record.published && <ExternalButtonLink href={siteUrl(`/galeria/${record.slug}`)}>Ver no site</ExternalButtonLink>}
          </>
        )
      }
      deleteTitle="Excluir este álbum?"
      deleteText={<p>O álbum “{record?.title}” será removido do site. As fotos continuam na Biblioteca de mídia. Esta ação não pode ser desfeita.</p>}
    >
      <FormSection title="Álbum" columns={2}>
        <F.Text name="title" label="Título" required maxLength={200} fieldClassName="span-2" help="Ex.: Posse dos novos acadêmicos — 2026" />
        <div className="span-2">
          <SlugField basePath="/galeria/" />
        </div>
        <F.Text name="date" type="date" label="Data do evento" help="Opcional." />
        <F.Checkbox name="published" label="Publicado (visível no site)" help="Desmarque para preparar o álbum antes de mostrá-lo." />
        <F.TextArea name="description" label="Descrição" rows={4} maxLength={2000} fieldClassName="span-2" />
      </FormSection>
      <FormSection title="Fotos" description="Envie várias fotos de uma vez pelo botão abaixo (dentro da janela, use “Escolher no computador” ou arraste os arquivos). Arraste as miniaturas para mudar a ordem.">
        <F.Gallery name="photoIds" label="Fotos do álbum" max={1000} />
        <F.Image name="coverId" label="Capa do álbum" emptyText="Sem capa escolhida: o site usa a primeira foto." />
      </FormSection>
    </EntityFormPage>
  );
}
