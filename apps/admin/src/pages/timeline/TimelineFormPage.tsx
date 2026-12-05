import { useParams } from 'react-router';
import type { z } from 'zod';
import { timelineEventSchema, type TimelineEvent } from '@apl/shared';
import { useEntityForm } from '../../hooks/useEntityForm';
import { typedFields } from '../../components/form/FormFields';
import { EntityFormPage } from '../../components/form/EntityFormPage';
import { FormSection } from '../../components/form/FormSection';

type In = z.input<typeof timelineEventSchema>;
type Out = z.output<typeof timelineEventSchema>;
const F = typedFields<In>();
const LIST = '/historico/linha-do-tempo';

export function TimelineFormPage() {
  const { id } = useParams();
  const entity = useEntityForm<In, Out, TimelineEvent>({
    collection: 'timeline',
    id,
    schema: timelineEventSchema,
    empty: { year: '', title: '', description: '', imageId: null },
    fromRecord: (e) => ({ year: e.year, title: e.title, description: e.description, imageId: e.imageId }),
    listPath: LIST,
    editPath: (newId) => `${LIST}/${newId}`,
    messages: { created: 'Marco cadastrado.', saved: 'Marco salvo.', deleted: 'Marco excluído.' },
  });
  const title = entity.item.data?.title;

  return (
    <EntityFormPage
      entity={entity}
      title={entity.isNew ? 'Novo marco' : 'Editar marco'}
      breadcrumbs={[{ label: 'Histórico' }, { label: 'Linha do tempo', to: LIST }, { label: entity.isNew ? 'Novo' : title ?? '…' }]}
      deleteTitle="Excluir este marco?"
      deleteText={<p>“{title}” será removido da linha do tempo. Esta ação não pode ser desfeita.</p>}
    >
      <FormSection title="Marco histórico" columns={2}>
        <F.Text name="year" label="Ano ou data" required maxLength={20} help="Texto livre. Ex.: 2014 ou Mai/2014" />
        <F.Text name="title" label="Título" required maxLength={160} />
        <F.TextArea name="description" label="Descrição" rows={5} maxLength={1500} fieldClassName="span-2" />
        <div className="span-2">
          <F.Image name="imageId" label="Imagem (opcional)" />
        </div>
      </FormSection>
    </EntityFormPage>
  );
}
