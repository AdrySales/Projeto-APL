import { useParams } from 'react-router';
import type { z } from 'zod';
import { presidentSchema, type President } from '@apl/shared';
import { useEntityForm } from '../../hooks/useEntityForm';
import { typedFields } from '../../components/form/FormFields';
import { EntityFormPage } from '../../components/form/EntityFormPage';
import { FormSection } from '../../components/form/FormSection';

type In = z.input<typeof presidentSchema>;
type Out = z.output<typeof presidentSchema>;
const F = typedFields<In>();

export function PresidentFormPage() {
  const { id } = useParams();
  const entity = useEntityForm<In, Out, President>({
    collection: 'presidents',
    id,
    schema: presidentSchema,
    empty: { name: '', term: '', description: '', photoId: null, isCurrent: false, badge: '' },
    fromRecord: (p) => ({ name: p.name, term: p.term, description: p.description, photoId: p.photoId, isCurrent: p.isCurrent, badge: p.badge }),
    listPath: '/presidentes',
    editPath: (newId) => `/presidentes/${newId}`,
    messages: { created: 'Presidente cadastrado.', saved: 'Presidente salvo.', deleted: 'Presidente excluído.' },
  });
  const name = entity.item.data?.name;

  return (
    <EntityFormPage
      entity={entity}
      title={entity.isNew ? 'Novo presidente' : 'Editar presidente'}
      breadcrumbs={[{ label: 'Presidentes', to: '/presidentes' }, { label: entity.isNew ? 'Novo' : name ?? '…' }]}
      deleteTitle="Excluir este presidente?"
      deleteText={<p>{name} será removido(a) da galeria. Esta ação não pode ser desfeita.</p>}
    >
      <FormSection title="Dados do presidente" columns={2}>
        <F.Text name="name" label="Nome" required maxLength={160} fieldClassName="span-2" />
        <F.Text name="term" label="Mandato" maxLength={60} help="Ex.: 2020 – 2022" />
        <F.Text name="badge" label="Texto da faixa" maxLength={60} help="Em branco, o site mostra automaticamente “1º Presidente”, “2º Presidente”…" />
        <F.TextArea name="description" label="Descrição" rows={4} maxLength={1000} fieldClassName="span-2" />
        <div className="span-2">
          <F.Image name="photoId" label="Retrato" emptyText="Sem foto: o site mostra um retrato com as iniciais." />
        </div>
        <F.Checkbox
          name="isCurrent"
          label="É o(a) presidente atual"
          help="Ao marcar, os demais presidentes deixam de ser “atuais” automaticamente."
          fieldClassName="span-2"
        />
      </FormSection>
    </EntityFormPage>
  );
}
