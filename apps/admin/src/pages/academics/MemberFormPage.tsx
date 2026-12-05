import { useParams } from 'react-router';
import type { z } from 'zod';
import { memberSchema, type Member } from '@apl/shared';
import { useEntityForm } from '../../hooks/useEntityForm';
import { typedFields } from '../../components/form/FormFields';
import { EntityFormPage } from '../../components/form/EntityFormPage';
import { FormSection } from '../../components/form/FormSection';

type In = z.input<typeof memberSchema>;
type Out = z.output<typeof memberSchema>;
const F = typedFields<In>();

export function MemberFormPage() {
  const { id } = useParams();
  const entity = useEntityForm<In, Out, Member>({
    collection: 'members',
    id,
    schema: memberSchema,
    empty: { name: '', description: '', photoId: null, visible: true },
    fromRecord: (m) => ({ name: m.name, description: m.description, photoId: m.photoId, visible: m.visible }),
    listPath: '/academicos/membros',
    editPath: (newId) => `/academicos/membros/${newId}`,
    messages: { created: 'Membro cadastrado.', saved: 'Membro salvo.', deleted: 'Membro excluído.' },
  });
  const name = entity.item.data?.name;

  return (
    <EntityFormPage
      entity={entity}
      title={entity.isNew ? 'Novo membro' : 'Editar membro'}
      breadcrumbs={[{ label: 'Acadêmicos e Patronos' }, { label: 'Membros', to: '/academicos/membros' }, { label: entity.isNew ? 'Novo' : name ?? '…' }]}
      deleteTitle="Excluir este membro?"
      deleteText={<p>{name} será removido(a) do site. Para apenas escondê-lo(a), desmarque “Exibir no site”. Esta ação não pode ser desfeita.</p>}
    >
      <FormSection title="Dados do membro">
        <F.Text name="name" label="Nome" required maxLength={160} />
        <F.TextArea name="description" label="Descrição" rows={3} maxLength={500} help="Ex.: Poeta e cronista. Cadeira 12." />
        <F.Image name="photoId" label="Foto" emptyText="Sem foto: o site mostra as iniciais." />
        <F.Checkbox name="visible" label="Exibir no site" help="Desmarque para esconder o membro sem excluí-lo." />
      </FormSection>
    </EntityFormPage>
  );
}
